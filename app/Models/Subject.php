<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Subject extends Model
{
    use SoftDeletes;
    protected $table = 'subjects';
    protected $primaryKey = 'subject_id';

    protected $fillable = [
        'subject_code',
        'subject_name',
        'description',
        'credits',
        'department_id'
    ];

    protected $casts = [
        'credits' => 'integer',
    ];

    // Relationships
    public function department()
    {
        return $this->belongsTo(Department::class, 'department_id', 'department_id');
    }

    public function classSchedules()
    {
        return $this->hasMany(ClassSchedule::class, 'subject_id', 'subject_id');
    }

    public function sections()
    {
        return $this->belongsToMany(Section::class, 'class_schedules', 'subject_id', 'section_id');
    }
}
