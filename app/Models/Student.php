<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Student extends Model
{
    use SoftDeletes;
    protected $table = 'students';
    protected $primaryKey = 'student_id';

    protected $fillable = [
        'first_name',
        'last_name',
        'email',
        'phone',
        'date_of_birth',
        'gender',
        'address',
        'guardian_name',
        'guardian_phone',
        'guardian_email',
        'enrollment_date',
        'grade_level',
        'status'
    ];

    protected $casts = [
        'date_of_birth' => 'date',
        'enrollment_date' => 'date',
        'grade_level' => 'integer',
    ];

    // Relationships
    public function enrollments()
    {
        return $this->hasMany(Enrollment::class, 'student_id', 'student_id');
    }

    public function sections()
    {
        return $this->belongsToMany(Section::class, 'enrollments', 'student_id', 'section_id')
                    ->withPivot('academic_year', 'semester', 'enrollment_date', 'status')
                    ->withTimestamps();
    }

    public function attendanceRecords()
    {
        return $this->hasMany(AttendanceRecord::class, 'student_id', 'student_id');
    }

    // Accessor for full name
    public function getFullNameAttribute()
    {
        return "{$this->first_name} {$this->last_name}";
    }

    // Get current active enrollment
    public function currentEnrollment()
    {
        return $this->hasOne(Enrollment::class, 'student_id', 'student_id')
                    ->whereIn('status', ['active', 'approved'])
                    ->latest();
    }
}
