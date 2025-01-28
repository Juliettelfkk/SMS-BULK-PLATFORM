<?php

namespace App\Services;

use Maatwebsite\Excel\Facades\Excel;

class ExportService
{
    public function exportData(string $format, string $exportClass)
    {
        return Excel::download(new $exportClass, "templates.$format");
    }
}
