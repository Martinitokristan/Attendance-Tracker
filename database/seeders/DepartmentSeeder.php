<?php

namespace Database\Seeders;

use App\Models\Department;
use Illuminate\Database\Seeder;

class DepartmentSeeder extends Seeder
{
    /**
     * Run the database seeds.
     *
     * @return void
     */
    public function run()
    {
        $departments = [
            [
                'department_name' => 'Computer Science',
                'department_code' => 'CS',
                'description' => 'Computer Science and Information Technology programs',
                'status' => 'active',
            ],
            [
                'department_name' => 'Engineering',
                'department_code' => 'ENG',
                'description' => 'Engineering programs including Civil, Electrical, and Mechanical',
                'status' => 'active',
            ],
            [
                'department_name' => 'Business Administration',
                'department_code' => 'BA',
                'description' => 'Business, Accounting, and Management programs',
                'status' => 'active',
            ],
            [
                'department_name' => 'Liberal Arts',
                'department_code' => 'LA',
                'description' => 'Humanities, Social Sciences, and Liberal Arts programs',
                'status' => 'active',
            ],
            [
                'department_name' => 'Education',
                'department_code' => 'EDU',
                'description' => 'Teacher Education and Educational Studies programs',
                'status' => 'active',
            ],
            [
                'department_name' => 'Health Sciences',
                'department_code' => 'HS',
                'description' => 'Nursing, Medical Technology, and Allied Health programs',
                'status' => 'active',
            ],
        ];

        foreach ($departments as $department) {
            Department::create($department);
        }
    }
}
