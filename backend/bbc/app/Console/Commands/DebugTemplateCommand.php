<?php

namespace App\Console\Commands;

use App\Models\Campagne;
use App\Models\Template;
use Illuminate\Console\Command;

class DebugTemplateCommand extends Command
{
    protected $signature = 'debug:template {template_id?} {--campaign_id=}';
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
                $this->inspectTemplate($template->content);
            } elseif ($campaign->content) {
                $this->info("Campaign content: " . substr($campaign->content, 0, 50) . "...");
                $this->inspectTemplate($campaign->content);
            } else {
                $this->error("No template or content found for this campaign");
            }
            
            // Inspect contact files
            $this->inspectContactFiles($campaign);
            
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
            return;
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
    }
    
    protected function inspectContactFiles(Campagne $campaign)
    {
        $files = $campaign->contact_files;
        
        if (empty($files)) {
            $this->warn("No contact files found for this campaign");
            return;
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
            } else {
                $this->warn("No headers found in file");
            }
            
            $this->info("Total contacts: " . ($file['total_contacts'] ?? 'unknown'));
            
            if (!empty($file['error_message'])) {
                $this->error("File error: " . $file['error_message']);
            }
        }
    }
}