<?php
namespace App\Exports;

use App\Models\User;
use Rap2hpoutre\FastExcel\FastExcel;

class BaseExport
{
    public function export($entity, $format = 'xlsx')
    {
        // Fetch the passed entity (e.g., User or another model)
        $data = $entity::all();

        // Export based on the provided format
        if ($format === 'csv') {
            return (new FastExcel($data))->download('data.csv');
        }

        // Default to xlsx format
        return (new FastExcel($data))->download('data.xlsx');
    }
}
