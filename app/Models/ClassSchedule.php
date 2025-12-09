<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class ClassSchedule extends Model
{
    use SoftDeletes;
    protected $table = 'class_schedules';
    protected $primaryKey = 'schedule_id';

    protected $fillable = [
        'section_id',
        'subject_id',
        'teacher_id',
        'day_of_week',
        'start_time',
        'end_time',
        'room_number',
        'academic_year',
        'semester'
    ];

    protected $casts = [
        'start_time' => 'datetime:H:i:s',
        'end_time' => 'datetime:H:i:s',
    ];

    // Relationships
    public function section()
    {
        return $this->belongsTo(Section::class, 'section_id', 'section_id');
    }

    public function subject()
    {
        return $this->belongsTo(Subject::class, 'subject_id', 'subject_id');
    }

    public function teacher()
    {
        return $this->belongsTo(Teacher::class, 'teacher_id', 'teacher_id');
    }

    public function attendanceRecords()
    {
        return $this->hasMany(AttendanceRecord::class, 'schedule_id', 'schedule_id');
    }

    // Accessor for schedule details
    public function getScheduleDetailsAttribute()
    {
        return "{$this->day_of_week} {$this->start_time} - {$this->end_time}";
    }
}
