# SQL QUERIES - School Attendance Tracking System

This document contains 10+ SQL queries for the School Attendance Tracking System with both SQL code and expected outputs.

---

## Query 1: Get All Attendance Records of a Specific Student

### SQL Code:

```sql
SELECT
    ar.attendance_id,
    ar.attendance_date,
    s.subject_name,
    ar.status,
    ar.time_in,
    ar.remarks,
    CONCAT(t.first_name, ' ', t.last_name) AS marked_by_teacher
FROM attendance_records ar
INNER JOIN class_schedules cs ON ar.schedule_id = cs.schedule_id
INNER JOIN subjects s ON cs.subject_id = s.subject_id
INNER JOIN teachers t ON ar.marked_by = t.teacher_id
WHERE ar.student_id = 1
ORDER BY ar.attendance_date DESC;
```

### Expected Output:

```
+---------------+------------------+--------------+---------+----------+---------+--------------------+
| attendance_id | attendance_date  | subject_name | status  | time_in  | remarks | marked_by_teacher  |
+---------------+------------------+--------------+---------+----------+---------+--------------------+
| 45            | 2025-12-08       | Mathematics  | Present | 08:00:00 | NULL    | Jane Smith         |
| 44            | 2025-12-07       | Science      | Late    | 08:15:00 | Traffic | Robert Johnson     |
| 43            | 2025-12-06       | English      | Present | 08:00:00 | NULL    | Maria Garcia       |
+---------------+------------------+--------------+---------+----------+---------+--------------------+
```

---

## Query 2: Get Today's Attendance List

### SQL Code:

```sql
SELECT
    CONCAT(st.first_name, ' ', st.last_name) AS student_name,
    sec.section_name,
    sec.grade_level,
    sub.subject_name,
    ar.status,
    ar.time_in,
    CONCAT(t.first_name, ' ', t.last_name) AS teacher_name
FROM attendance_records ar
INNER JOIN students st ON ar.student_id = st.student_id
INNER JOIN class_schedules cs ON ar.schedule_id = cs.schedule_id
INNER JOIN sections sec ON cs.section_id = sec.section_id
INNER JOIN subjects sub ON cs.subject_id = sub.subject_id
INNER JOIN teachers t ON cs.teacher_id = t.teacher_id
WHERE DATE(ar.attendance_date) = CURDATE()
ORDER BY sec.grade_level, sec.section_name, st.last_name;
```

### Expected Output:

```
+-----------------+--------------+-------------+--------------+---------+----------+-----------------+
| student_name    | section_name | grade_level | subject_name | status  | time_in  | teacher_name    |
+-----------------+--------------+-------------+--------------+---------+----------+-----------------+
| John Doe        | Section A    | 10          | Mathematics  | Present | 08:00:00 | Jane Smith      |
| Emily Johnson   | Section A    | 10          | Mathematics  | Present | 08:00:00 | Jane Smith      |
| Michael Williams| Section A    | 10          | Mathematics  | Absent  | NULL     | Jane Smith      |
| Sarah Brown     | Section A    | 10          | Mathematics  | Late    | 08:20:00 | Jane Smith      |
+-----------------+--------------+-------------+--------------+---------+----------+-----------------+
```

---

## Query 3: Count Total Absences of Each Student

### SQL Code:

```sql
SELECT
    st.student_id,
    CONCAT(st.first_name, ' ', st.last_name) AS student_name,
    st.grade_level,
    COUNT(ar.attendance_id) AS total_absences
FROM students st
LEFT JOIN attendance_records ar ON st.student_id = ar.student_id AND ar.status = 'Absent'
GROUP BY st.student_id, st.first_name, st.last_name, st.grade_level
ORDER BY total_absences DESC, st.last_name;
```

### Expected Output:

```
+------------+-----------------+-------------+-----------------+
| student_id | student_name    | grade_level | total_absences  |
+------------+-----------------+-------------+-----------------+
| 5          | Daniel Martinez | 10          | 8               |
| 3          | Michael Williams| 10          | 6               |
| 8          | Amanda Rodriguez| 10          | 4               |
| 1          | John Doe        | 10          | 2               |
| 2          | Emily Johnson   | 10          | 0               |
+------------+-----------------+-------------+-----------------+
```

---

## Query 4: Count Late Entries per Student

### SQL Code:

```sql
SELECT
    st.student_id,
    CONCAT(st.first_name, ' ', st.last_name) AS student_name,
    COUNT(ar.attendance_id) AS late_count,
    MIN(ar.time_in) AS earliest_late,
    MAX(ar.time_in) AS latest_late
FROM students st
INNER JOIN attendance_records ar ON st.student_id = ar.student_id
WHERE ar.status = 'Late'
GROUP BY st.student_id, st.first_name, st.last_name
ORDER BY late_count DESC;
```

### Expected Output:

```
+------------+-----------------+------------+---------------+--------------+
| student_id | student_name    | late_count | earliest_late | latest_late  |
+------------+-----------------+------------+---------------+--------------+
| 4          | Sarah Brown     | 12         | 08:05:00      | 08:45:00     |
| 7          | Christopher G.  | 8          | 08:10:00      | 08:30:00     |
| 9          | Joshua Wilson   | 5          | 08:15:00      | 08:25:00     |
| 2          | Emily Johnson   | 3          | 08:08:00      | 08:18:00     |
+------------+-----------------+------------+---------------+--------------+
```

---

## Query 5: Get Perfect Attendance Students (No Absences or Lates)

### SQL Code:

```sql
SELECT
    st.student_id,
    CONCAT(st.first_name, ' ', st.last_name) AS student_name,
    st.grade_level,
    sec.section_name,
    COUNT(ar.attendance_id) AS total_classes_attended
FROM students st
INNER JOIN enrollments e ON st.student_id = e.student_id AND e.status = 'active'
INNER JOIN sections sec ON e.section_id = sec.section_id
INNER JOIN attendance_records ar ON st.student_id = ar.student_id AND ar.status = 'Present'
WHERE st.student_id NOT IN (
    SELECT DISTINCT student_id
    FROM attendance_records
    WHERE status IN ('Absent', 'Late')
)
GROUP BY st.student_id, st.first_name, st.last_name, st.grade_level, sec.section_name
ORDER BY total_classes_attended DESC;
```

### Expected Output:

```
+------------+-----------------+-------------+--------------+-------------------------+
| student_id | student_name    | grade_level | section_name | total_classes_attended  |
+------------+-----------------+-------------+--------------+-------------------------+
| 2          | Emily Johnson   | 10          | Section A    | 45                      |
| 6          | Jessica Davis   | 10          | Section A    | 44                      |
| 10         | Ashley Anderson | 10          | Section A    | 43                      |
+------------+-----------------+-------------+--------------+-------------------------+
```

---

## Query 6: Show Attendance Per Subject

### SQL Code:

```sql
SELECT
    sub.subject_code,
    sub.subject_name,
    COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) AS present_count,
    COUNT(CASE WHEN ar.status = 'Absent' THEN 1 END) AS absent_count,
    COUNT(CASE WHEN ar.status = 'Late' THEN 1 END) AS late_count,
    COUNT(CASE WHEN ar.status = 'Excused' THEN 1 END) AS excused_count,
    COUNT(ar.attendance_id) AS total_records,
    ROUND((COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) / COUNT(ar.attendance_id)) * 100, 2) AS attendance_rate
FROM subjects sub
INNER JOIN class_schedules cs ON sub.subject_id = cs.subject_id
LEFT JOIN attendance_records ar ON cs.schedule_id = ar.schedule_id
GROUP BY sub.subject_id, sub.subject_code, sub.subject_name
ORDER BY attendance_rate DESC;
```

### Expected Output:

```
+--------------+------------------------+---------------+--------------+------------+---------------+---------------+-----------------+
| subject_code | subject_name           | present_count | absent_count | late_count | excused_count | total_records | attendance_rate |
+--------------+------------------------+---------------+--------------+------------+---------------+---------------+-----------------+
| PE101        | Physical Education     | 95            | 2            | 3          | 0             | 100           | 95.00           |
| MATH101      | Algebra I              | 88            | 8            | 6          | 2             | 104           | 84.62           |
| SCI101       | Biology                | 82            | 12           | 8          | 3             | 105           | 78.10           |
| ENG101       | English Literature     | 79            | 15           | 7          | 4             | 105           | 75.24           |
+--------------+------------------------+---------------+--------------+------------+---------------+---------------+-----------------+
```

---

## Query 7: Show Attendance Per Teacher Per Class

### SQL Code:

```sql
SELECT
    CONCAT(t.first_name, ' ', t.last_name) AS teacher_name,
    t.department,
    sub.subject_name,
    sec.section_name,
    sec.grade_level,
    COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) AS present,
    COUNT(CASE WHEN ar.status = 'Absent' THEN 1 END) AS absent,
    COUNT(ar.attendance_id) AS total_marked,
    ROUND((COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) / COUNT(ar.attendance_id)) * 100, 2) AS attendance_rate
FROM teachers t
INNER JOIN class_schedules cs ON t.teacher_id = cs.teacher_id
INNER JOIN subjects sub ON cs.subject_id = sub.subject_id
INNER JOIN sections sec ON cs.section_id = sec.section_id
LEFT JOIN attendance_records ar ON cs.schedule_id = ar.schedule_id
GROUP BY t.teacher_id, t.first_name, t.last_name, t.department, sub.subject_name, sec.section_name, sec.grade_level
ORDER BY teacher_name, sec.grade_level;
```

### Expected Output:

```
+------------------+--------------------+------------------------+--------------+-------------+---------+--------+--------------+-----------------+
| teacher_name     | department         | subject_name           | section_name | grade_level | present | absent | total_marked | attendance_rate |
+------------------+--------------------+------------------------+--------------+-------------+---------+--------+--------------+-----------------+
| Jane Smith       | Mathematics        | Algebra I              | Section A    | 10          | 88      | 8      | 104          | 84.62           |
| Robert Johnson   | Science            | Biology                | Section A    | 10          | 82      | 12     | 105          | 78.10           |
| Maria Garcia     | English            | English Literature     | Section A    | 10          | 79      | 15     | 105          | 75.24           |
| David Williams   | Social Studies     | World History          | Section A    | 10          | 85      | 10     | 100          | 85.00           |
+------------------+--------------------+------------------------+--------------+-------------+---------+--------+--------------+-----------------+
```

---

## Query 8: Get Attendance Summary by Date Range

### SQL Code:

```sql
SELECT
    ar.attendance_date,
    COUNT(DISTINCT ar.student_id) AS total_students,
    COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) AS present,
    COUNT(CASE WHEN ar.status = 'Absent' THEN 1 END) AS absent,
    COUNT(CASE WHEN ar.status = 'Late' THEN 1 END) AS late,
    COUNT(CASE WHEN ar.status = 'Excused' THEN 1 END) AS excused,
    ROUND((COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) / COUNT(ar.attendance_id)) * 100, 2) AS attendance_percentage
FROM attendance_records ar
WHERE ar.attendance_date BETWEEN '2025-12-01' AND '2025-12-08'
GROUP BY ar.attendance_date
ORDER BY ar.attendance_date DESC;
```

### Expected Output:

```
+------------------+----------------+---------+--------+------+---------+-----------------------+
| attendance_date  | total_students | present | absent | late | excused | attendance_percentage |
+------------------+----------------+---------+--------+------+---------+-----------------------+
| 2025-12-08       | 10             | 28      | 3      | 2    | 1       | 82.35                 |
| 2025-12-07       | 10             | 30      | 2      | 1    | 0       | 90.91                 |
| 2025-12-06       | 10             | 27      | 4      | 2    | 0       | 81.82                 |
| 2025-12-05       | 10             | 29      | 1      | 2    | 1       | 87.88                 |
+------------------+----------------+---------+--------+------+---------+-----------------------+
```

---

## Query 9: Find Students Below 75% Attendance Rate

### SQL Code:

```sql
SELECT
    st.student_id,
    CONCAT(st.first_name, ' ', st.last_name) AS student_name,
    st.email,
    st.guardian_phone,
    COUNT(ar.attendance_id) AS total_classes,
    COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) AS attended,
    COUNT(CASE WHEN ar.status = 'Absent' THEN 1 END) AS absent,
    ROUND((COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) / COUNT(ar.attendance_id)) * 100, 2) AS attendance_rate
FROM students st
LEFT JOIN attendance_records ar ON st.student_id = ar.student_id
GROUP BY st.student_id, st.first_name, st.last_name, st.email, st.guardian_phone
HAVING attendance_rate < 75 OR attendance_rate IS NULL
ORDER BY attendance_rate ASC;
```

### Expected Output:

```
+------------+-----------------+---------------------------+----------------+---------------+----------+--------+-----------------+
| student_id | student_name    | email                     | guardian_phone | total_classes | attended | absent | attendance_rate |
+------------+-----------------+---------------------------+----------------+---------------+----------+--------+-----------------+
| 5          | Daniel Martinez | daniel.m@student.sch.com  | 555-2005       | 45            | 28       | 12     | 62.22           |
| 3          | Michael Williams| michael.w@student.sch.com | 555-2003       | 48            | 35       | 10     | 72.92           |
| 8          | Amanda Rodriguez| amanda.r@student.sch.com  | 555-2008       | 42            | 31       | 8      | 73.81           |
+------------+-----------------+---------------------------+----------------+---------------+----------+--------+-----------------+
```

---

## Query 10: Get Monthly Attendance Report for a Section

### SQL Code:

```sql
SELECT
    CONCAT(st.first_name, ' ', st.last_name) AS student_name,
    COUNT(ar.attendance_id) AS total_classes,
    COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) AS present,
    COUNT(CASE WHEN ar.status = 'Absent' THEN 1 END) AS absent,
    COUNT(CASE WHEN ar.status = 'Late' THEN 1 END) AS late,
    COUNT(CASE WHEN ar.status = 'Excused' THEN 1 END) AS excused,
    ROUND((COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) / COUNT(ar.attendance_id)) * 100, 2) AS attendance_rate
FROM students st
INNER JOIN enrollments e ON st.student_id = e.student_id
INNER JOIN sections sec ON e.section_id = sec.section_id
LEFT JOIN attendance_records ar ON st.student_id = ar.student_id
    AND MONTH(ar.attendance_date) = 12
    AND YEAR(ar.attendance_date) = 2025
WHERE sec.section_id = 3
GROUP BY st.student_id, st.first_name, st.last_name
ORDER BY attendance_rate DESC;
```

### Expected Output:

```
+-----------------+---------------+---------+--------+------+---------+-----------------+
| student_name    | total_classes | present | absent | late | excused | attendance_rate |
+-----------------+---------------+---------+--------+------+---------+-----------------+
| Emily Johnson   | 45            | 45      | 0      | 0    | 0       | 100.00          |
| Jessica Davis   | 44            | 44      | 0      | 0    | 0       | 100.00          |
| John Doe        | 43            | 41      | 2      | 0    | 0       | 95.35           |
| Sarah Brown     | 45            | 38      | 3      | 4    | 0       | 84.44           |
| Daniel Martinez | 45            | 28      | 12     | 3    | 2       | 62.22           |
+-----------------+---------------+---------+--------+------+---------+-----------------+
```

---

## Query 11: Get Class-wise Attendance for a Specific Day

### SQL Code:

```sql
SELECT
    cs.schedule_id,
    sec.section_name,
    sec.grade_level,
    sub.subject_name,
    CONCAT(t.first_name, ' ', t.last_name) AS teacher_name,
    cs.day_of_week,
    cs.start_time,
    cs.end_time,
    COUNT(ar.attendance_id) AS students_marked,
    COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) AS present,
    COUNT(CASE WHEN ar.status = 'Absent' THEN 1 END) AS absent,
    COUNT(CASE WHEN ar.status = 'Late' THEN 1 END) AS late
FROM class_schedules cs
INNER JOIN sections sec ON cs.section_id = sec.section_id
INNER JOIN subjects sub ON cs.subject_id = sub.subject_id
INNER JOIN teachers t ON cs.teacher_id = t.teacher_id
LEFT JOIN attendance_records ar ON cs.schedule_id = ar.schedule_id
    AND DATE(ar.attendance_date) = '2025-12-08'
WHERE cs.day_of_week = 'Monday'
GROUP BY cs.schedule_id, sec.section_name, sec.grade_level, sub.subject_name,
         t.first_name, t.last_name, cs.day_of_week, cs.start_time, cs.end_time
ORDER BY sec.grade_level, cs.start_time;
```

### Expected Output:

```
+-------------+--------------+-------------+--------------------+-----------------+-------------+------------+----------+-----------------+---------+--------+------+
| schedule_id | section_name | grade_level | subject_name       | teacher_name    | day_of_week | start_time | end_time | students_marked | present | absent | late |
+-------------+--------------+-------------+--------------------+-----------------+-------------+------------+----------+-----------------+---------+--------+------+
| 1           | Section A    | 10          | Algebra I          | Jane Smith      | Monday      | 08:00:00   | 09:00:00 | 10              | 8       | 1      | 1    |
| 2           | Section A    | 10          | Biology            | Robert Johnson  | Monday      | 09:15:00   | 10:15:00 | 10              | 9       | 1      | 0    |
| 3           | Section A    | 10          | English Literature | Maria Garcia    | Monday      | 10:30:00   | 11:30:00 | 10              | 10      | 0      | 0    |
+-------------+--------------+-------------+--------------------+-----------------+-------------+------------+----------+-----------------+---------+--------+------+
```

---

## Query 12: Get Average Attendance Rate by Grade Level

### SQL Code:

```sql
SELECT
    sec.grade_level,
    COUNT(DISTINCT st.student_id) AS total_students,
    COUNT(ar.attendance_id) AS total_records,
    COUNT(CASE WHEN ar.status = 'Present' THEN 1 END) AS total_present,
    COUNT(CASE WHEN ar.status = 'Absent' THEN 1 END) AS total_absent,
    ROUND(AVG(CASE WHEN ar.status = 'Present' THEN 100 ELSE 0 END), 2) AS avg_attendance_rate
FROM sections sec
INNER JOIN enrollments e ON sec.section_id = e.section_id AND e.status = 'active'
INNER JOIN students st ON e.student_id = st.student_id
LEFT JOIN attendance_records ar ON st.student_id = ar.student_id
GROUP BY sec.grade_level
ORDER BY sec.grade_level;
```

### Expected Output:

```
+-------------+----------------+---------------+--------------+--------------+---------------------+
| grade_level | total_students | total_records | total_present| total_absent | avg_attendance_rate |
+-------------+----------------+---------------+--------------+--------------+---------------------+
| 9           | 15             | 450           | 385          | 42           | 85.56               |
| 10          | 10             | 420           | 352          | 48           | 83.81               |
| 11          | 12             | 380           | 335          | 35           | 88.16               |
| 12          | 8              | 290           | 268          | 18           | 92.41               |
+-------------+----------------+---------------+--------------+--------------+---------------------+
```

---

## Summary

These 12 SQL queries demonstrate:

1. ✅ Student-specific attendance records
2. ✅ Daily attendance summaries
3. ✅ Absence counting and tracking
4. ✅ Late entry monitoring
5. ✅ Perfect attendance identification
6. ✅ Subject-wise attendance analysis
7. ✅ Teacher-class attendance tracking
8. ✅ Date range summaries
9. ✅ At-risk student identification
10. ✅ Monthly section reports
11. ✅ Class-specific daily reports
12. ✅ Grade-level analytics

All queries can be executed directly in MySQL or through Laravel's query builder/Eloquent ORM.
