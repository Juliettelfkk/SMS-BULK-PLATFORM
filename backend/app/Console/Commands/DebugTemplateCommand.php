<?php

namespace App\Console\Commands;

use App\Models\Campagne;
use App\Models\Template;
use Illuminate\Console\Command;
use Illuminate\Support\Facades\Log;

class DebugTemplateCommand extends Command
{
    protected $signature = 'debug:template {template_id?} {--campaign_id=} {--test-personalization}';
    protected $description = 'Debug template variables for a specific template or campaign';

    public function handle()
    {
        if ($this->option('campaign_id')) {
            $campaign = Campagne::find($this->option('campaign_id'));
            
            if (!$campaign) {
                $this->error("Campaign not found with ID: " . $this->option('campaign_id'));
                return 1;
            }
            
            $template = null;
            if ($campaign->template_id) {
                $template = Template::find($campaign->template_id);
            }
            
            $this->info("Campaign: " . $campaign->name . " (ID: " . $campaign->id . ")");
            
            if ($template) {
                $this->info("Template: " . $template->name . " (ID: " . $template->id . ")");
                $variables = $this->inspectTemplate($template->content);
            } elseif ($campaign->content) {
                $this->info("Campaign content: " . substr($campaign->content, 0, 50) . "...");
                $variables = $this->inspectTemplate($campaign->content);
            } else {
                $this->error("No template or content found for this campaign");
                return 1;
            }
            
            // Inspect contact files
            $files = $this->inspectContactFiles($campaign);
            
            // Test personalization if requested
            if ($this->option('test-personalization') && !empty($files) && !empty($variables)) {
                $this->testPersonalization($campaign, $files, $variables);
            }
            
        } elseif ($this->argument('template_id')) {
            $template = Template::find($this->argument('template_id'));
            
            if (!$template) {
                $this->error("Template not found with ID: " . $this->argument('template_id'));
                return 1;
            }
            
            $this->info("Template: " . $template->name . " (ID: " . $template->id . ")");
            $this->inspectTemplate($template->content);
        } else {
            $this->error("Please provide either a template_id or --campaign_id option");
            return 1;
        }
        
        return 0;
    }
    
    protected function inspectTemplate($content)
    {
        preg_match_all('/\{([^}]+)\}/', $content, $matches);
        $variables = array_unique($matches[1] ?? []);
        
        $this->info("Template Content:");
        $this->line($content);
        $this->line("");
        
        if (empty($variables)) {
            $this->info("No variables found in template");
            return [];
        }
        
        $this->info("Variables found:");
        foreach ($variables as $variable) {
            $this->line(" - " . $variable);
        }
        
        // Check for non-standard variables
        $standardVariables = config('templates.standard_variables', []);
        $standardVarNames = array_column($standardVariables, 'name');
        
        $nonStandardVars = array_filter($variables, function($var) use ($standardVarNames) {
            return !in_array($var, $standardVarNames);
        });
        
        if (!empty($nonStandardVars)) {
            $this->info("Non-standard variables (require file data):");
            foreach ($nonStandardVars as $variable) {
                $this->line(" - " . $variable);
            }
        }
        
        return $variables;
    }
    
    protected function inspectContactFiles(Campagne $campaign)
    {
        $files = $campaign->contact_files;
        
        if (empty($files)) {
            $this->warn("No contact files found for this campaign");
            return [];
        }
        
        if (is_string($files)) {
            $files = json_decode($files, true);
        }
        
        $this->info("Contact files found: " . count($files));
        
        foreach ($files as $index => $file) {
            $this->line("");
            $this->info("File #" . ($index + 1) . ": " . ($file['original_filename'] ?? 'unnamed'));
            
            if (!empty($file['headers'])) {
                $this->info("Headers:");
                foreach ($file['headers'] as $header) {
                    $this->line(" - " . $header);
                }
                
                // Dump the raw file headers for debugging
                $this->line("Raw headers (as received from file):");
                $this->line(json_encode($file['headers']));
            } else {
                $this->warn("No headers found in file");
            }
            
            $this->info("Total contacts: " . ($file['total_contacts'] ?? 'unknown'));
            
            if (!empty($file['error_message'])) {
                $this->error("File error: " . $file['error_message']);
            }
            
            // If file has content, try to decode and analyze it
            if (!empty($file['content'])) {
                $this->info("File has content - analyzing first rows...");
                $this->analyzeFileContent($file);
            }
        }
        
        return $files;
    }
    
    protected function analyzeFileContent($file) 
    {
        try {
            // Create temp file from base64 content
            $content = base64_decode($file['content']);
            if ($content === false) {
                $this->error("Failed to decode base64 content");
                return;
            }
            
            $tempFile = tempnam(sys_get_temp_dir(), 'debug_csv_');
            file_put_contents($tempFile, $content);
            
            // Read the first 3 rows of the file
            $fileHandle = fopen($tempFile, 'r');
            if ($fileHandle === false) {
                $this->error("Failed to open temp file");
                unlink($tempFile);
                return;
            }
            
            // Read headers
            $headers = fgetcsv($fileHandle);
            if ($headers === false) {
                $this->error("Failed to read CSV headers");
                fclose($fileHandle);
                unlink($tempFile);
                return;
            }
            
            $this->info("Actual CSV headers from file:");
            $this->line(json_encode($headers));
            
            // Find age column index (for debugging)
            $ageIndex = array_search('age', array_map('strtolower', $headers));
            if ($ageIndex !== false) {
                $this->info("'age' column found at index {$ageIndex}");
            } else {
                $this->error("'age' column NOT found in headers");
            }
            
            // Read a couple of data rows
            $this->info("First data rows (for debugging):");
            $rowCount = 0;
            while (($row = fgetcsv($fileHandle)) !== false && $rowCount < 3) {
                $rowCount++;
                $this->line("Row {$rowCount}: " . json_encode($row));
                
                // Show specific cell value for age if we found its index
                if ($ageIndex !== false && isset($row[$ageIndex])) {
                    $this->info("  Value at 'age' column: " . $row[$ageIndex]);
                }
            }
            
            fclose($fileHandle);
            unlink($tempFile);
            
        } catch (\Exception $e) {
            $this->error("Error analyzing file: " . $e->getMessage());
        }
    }
    
    protected function testPersonalization(Campagne $campaign, array $files, array $variables)
    {
        $this->info("");
        $this->info("Testing personalization with first contact from file...");
        
        try {
            // Get the first file with content
            $file = null;
            foreach ($files as $f) {
                if (!empty($f['content'])) {
                    $file = $f;
                    break;
                }
            }
            
            if (!$file) {
                $this->error("No file with content found");
                return;
            }
            
            // Create temp file
            $content = base64_decode($file['content']);
            $tempFile = tempnam(sys_get_temp_dir(), 'debug_pers_');
            file_put_contents($tempFile, $content);
            
            // Read headers and first data row
            $fileHandle = fopen($tempFile, 'r');
            $headers = fgetcsv($fileHandle);
            $firstRow = fgetcsv($fileHandle);
            fclose($fileHandle);
            unlink($tempFile);
            
            if (!$headers || !$firstRow) {
                $this->error("Could not read headers or data from file");
                return;
            }
            
            // Get message template
            $messageTemplate = "";
            if ($campaign->content) {
                $messageTemplate = $campaign->content;
            } elseif ($campaign->template_id) {
                $template = Template::find($campaign->template_id);
                if ($template) {
                    $messageTemplate = $template->content;
                }
            }
            
            // Combine headers and data to create contact data
            $contactData = [];
            foreach ($headers as $index => $header) {
                if (isset($firstRow[$index])) {
                    $contactData[strtolower(trim($header))] = $firstRow[$index];
                }
            }
            
            $this->info("Contact data for personalization:");
            $this->line(json_encode($contactData));
            
            // Special check for 'age' variable
            if (in_array('age', array_map('strtolower', $variables))) {
                $ageValue = $contactData['age'] ?? "NOT FOUND";
                $this->info("'age' variable value: " . $ageValue);
                
                // Check all possible headers for something resembling age
                foreach ($contactData as $key => $value) {
                    if (strpos($key, 'age') !== false || 
                        $key == 'years' || 
                        $key == 'year' || 
                        is_numeric($value)) {
                        $this->info("Potential age-related field: {$key} = {$value}");
                    }
                }
            }
            
            // Attempt to personalize the message
            $personalized = $this->personalizeMessageWithData($messageTemplate, $contactData, $variables);
            
            $this->info("Personalized message:");
            $this->line($personalized);
            
        } catch (\Exception $e) {
            $this->error("Error in personalization test: " . $e->getMessage());
        }
    }
    
    protected function personalizeMessageWithData(string $template, array $contactData, array $variables): string
    {
        // Build replacement array
        $replacements = [];
        foreach ($variables as $var) {
            // Try both original case and lowercase
            $value = $contactData[$var] ?? $contactData[strtolower($var)] ?? 'NaN';
            $replacements['{' . $var . '}'] = $value;
            
            $this->info("Variable '{$var}': " . ($value == 'NaN' ? "NOT FOUND IN DATA" : "Value = {$value}"));
        }
        
        // Replace variables in template
        return str_replace(
            array_keys($replacements),
            array_values($replacements),
            $template
        );
    }
}