<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Department extends Model
{
    use HasFactory, SoftDeletes;

    protected $table = 'departments';
    protected $primaryKey = 'department_id';
    public $incrementing = true;
    protected $keyType = 'int';

    protected $fillable = [
        'department_name',
        'department_code',
        'description',
        'status',
    ];

    protected $casts = [
        'created_at' => 'datetime',
        'updated_at' => 'datetime',
        'deleted_at' => 'datetime',
    ];

    // Relationships
    public function teachers()
    {
        return $this->hasMany(Teacher::class, 'department_id', 'department_id');
    }

    public function sections()
    {
        return $this->hasMany(Section::class, 'department_id', 'department_id');
    }

    public function subjects()
    {
        return $this->hasMany(Subject::class, 'department_id', 'department_id');
    }
}
