<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class AttendanceRecord extends Model
{
    use SoftDeletes;
    protected $table = 'attendance_records';
    protected $primaryKey = 'attendance_id';

    protected $fillable = [
        'student_id',
        'schedule_id',
        'attendance_date',
        'status',
        'time_in',
        'remarks',
        'marked_by'
    ];

    protected $casts = [
        'attendance_date' => 'date',
        'time_in' => 'datetime:H:i:s',
    ];

    // Relationships
    public function student()
    {
        return $this->belongsTo(Student::class, 'student_id', 'student_id');
    }

    public function classSchedule()
    {
        return $this->belongsTo(ClassSchedule::class, 'schedule_id', 'schedule_id');
    }

    public function markedByTeacher()
    {
        return $this->belongsTo(Teacher::class, 'marked_by', 'teacher_id');
    }

    // Scopes for filtering
    public function scopePresent($query)
    {
        return $query->where('status', 'Present');
    }

    public function scopeAbsent($query)
    {
        return $query->where('status', 'Absent');
    }

    public function scopeLate($query)
    {
        return $query->where('status', 'Late');
    }

    public function scopeToday($query)
    {
        return $query->whereDate('attendance_date', today());
    }

    public function scopeByDate($query, $date)
    {
        return $query->whereDate('attendance_date', $date);
    }
}
