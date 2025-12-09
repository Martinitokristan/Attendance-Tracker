<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Section extends Model
{
    use SoftDeletes;
    protected $table = 'sections';
    protected $primaryKey = 'section_id';

    protected $fillable = [
        'section_name',
        'grade_level',
        'room_number',
        'capacity',
        'academic_year',
        'department_id'
    ];

    protected $casts = [
        'grade_level' => 'integer',
        'capacity' => 'integer',
    ];

    // Relationships
    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id', 'department_id');
    }

    public function enrollments()
    {
        return $this->hasMany(Enrollment::class, 'section_id', 'section_id');
    }

    public function students()
    {
        return $this->belongsToMany(Student::class, 'enrollments', 'section_id', 'student_id')
                    ->withPivot('academic_year', 'semester', 'enrollment_date', 'status')
                    ->withTimestamps();
    }

    public function classSchedules()
    {
        return $this->hasMany(ClassSchedule::class, 'section_id', 'section_id');
    }

    // Alias for classSchedules (for convenience)
    public function schedules()
    {
        return $this->classSchedules();
    }

    // Accessor for full section name
    public function getFullSectionNameAttribute()
    {
        return "Grade {$this->grade_level} - {$this->section_name}";
    }
}
