"""
Generate comprehensive Mini Project Documentation for Student Attendance Management System.
Covers all 6 phases: Requirement Analysis, System Design, Database Implementation,
Query Implementation, Advanced Concepts, and Frontend Integration.
"""

from docx import Document
from docx.shared import Inches, Pt, Cm, RGBColor
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.enum.table import WD_TABLE_ALIGNMENT
from docx.enum.section import WD_ORIENT
from docx.oxml.ns import qn
import os

doc = Document()

# ─── Page Setup ───
for section in doc.sections:
    section.top_margin = Cm(2.54)
    section.bottom_margin = Cm(2.54)
    section.left_margin = Cm(2.54)
    section.right_margin = Cm(2.54)

# ─── Styles ───
style = doc.styles['Normal']
font = style.font
font.name = 'Times New Roman'
font.size = Pt(12)

style = doc.styles['Title']
style.font.name = 'Times New Roman'
style.font.size = Pt(28)
style.font.bold = True
style.font.color.rgb = RGBColor(0, 0, 0)

style = doc.styles['Heading 1']
style.font.name = 'Times New Roman'
style.font.size = Pt(18)
style.font.bold = True
style.font.color.rgb = RGBColor(0, 51, 102)

style = doc.styles['Heading 2']
style.font.name = 'Times New Roman'
style.font.size = Pt(14)
style.font.bold = True
style.font.color.rgb = RGBColor(0, 51, 102)

style = doc.styles['Heading 3']
style.font.name = 'Times New Roman'
style.font.size = Pt(12)
style.font.bold = True
style.font.color.rgb = RGBColor(0, 51, 102)

# ─── Helper Functions ───
def add_code_block(doc, code, font_size=Pt(9)):
    """Add a formatted code block."""
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(6)
    p.paragraph_format.space_after = Pt(6)
    run = p.add_run(code)
    run.font.name = 'Consolas'
    run.font.size = font_size
    # Add shading
    shading = run._element.makeelement(qn('w:shd'), {
        qn('w:val'): 'clear',
        qn('w:color'): 'auto',
        qn('w:fill'): 'F5F5F5'
    })
    return p

def add_table(doc, headers, rows, col_widths=None):
    """Add a formatted table."""
    table = doc.add_table(rows=1, cols=len(headers))
    table.style = 'Table Grid'
    table.alignment = WD_TABLE_ALIGNMENT.CENTER

    # Header row
    hdr_cells = table.rows[0].cells
    for i, header in enumerate(headers):
        hdr_cells[i].text = header
        for paragraph in hdr_cells[i].paragraphs:
            paragraph.alignment = WD_ALIGN_PARAGRAPH.CENTER
            for run in paragraph.runs:
                run.bold = True
                run.font.size = Pt(10)
                run.font.name = 'Times New Roman'
        # Shading
        shading = hdr_cells[i]._element.makeelement(qn('w:shd'), {
            qn('w:val'): 'clear',
            qn('w:color'): 'auto',
            qn('w:fill'): '003366'
        })
        hdr_cells[i]._element.get_or_add_tcPr().append(shading)
        for paragraph in hdr_cells[i].paragraphs:
            for run in paragraph.runs:
                run.font.color.rgb = RGBColor(255, 255, 255)

    # Data rows
    for row_data in rows:
        row_cells = table.add_row().cells
        for i, cell_text in enumerate(row_data):
            row_cells[i].text = str(cell_text)
            for paragraph in row_cells[i].paragraphs:
                for run in paragraph.runs:
                    run.font.size = Pt(10)
                    run.font.name = 'Times New Roman'

    doc.add_paragraph()
    return table


def add_bullet(doc, text, level=0):
    """Add a bullet point."""
    p = doc.add_paragraph(text, style='List Bullet')
    p.paragraph_format.left_indent = Cm(1.27 + level * 0.63)
    return p


# ═══════════════════════════════════════════════════════════════
# TITLE PAGE
# ═══════════════════════════════════════════════════════════════
for _ in range(6):
    doc.add_paragraph()

title = doc.add_paragraph()
title.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = title.add_run('Student Attendance\nManagement System')
run.font.size = Pt(28)
run.font.bold = True
run.font.name = 'Times New Roman'
run.font.color.rgb = RGBColor(0, 51, 102)

doc.add_paragraph()

subtitle = doc.add_paragraph()
subtitle.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = subtitle.add_run('Database Technologies Mini Project Documentation')
run.font.size = Pt(16)
run.font.name = 'Times New Roman'
run.font.color.rgb = RGBColor(80, 80, 80)

doc.add_paragraph()
doc.add_paragraph()

info = doc.add_paragraph()
info.alignment = WD_ALIGN_PARAGRAPH.CENTER
run = info.add_run('Full-Stack Web Application\nNode.js | Express.js | MySQL | Sequelize ORM | React.js')
run.font.size = Pt(12)
run.font.name = 'Times New Roman'
run.font.color.rgb = RGBColor(100, 100, 100)

doc.add_page_break()


# ═══════════════════════════════════════════════════════════════
# TABLE OF CONTENTS
# ═══════════════════════════════════════════════════════════════
doc.add_heading('Table of Contents', level=1)
doc.add_paragraph()

toc_items = [
    ('Phase 1: Requirement Analysis', [
        '1.1 Problem Statement',
        '1.2 System Purpose & Scope',
        '1.3 User Roles & Permissions',
        '1.4 Functional Requirements',
        '1.5 Non-Functional Requirements',
        '1.6 Input/Output Specification',
    ]),
    ('Phase 2: System Design', [
        '2.1 Entity Identification',
        '2.2 Entity-Relationship (ER) Diagram',
        '2.3 Relationship Mapping',
        '2.4 Cardinality Summary',
    ]),
    ('Phase 3: Database Implementation', [
        '3.1 Database Schema Overview',
        '3.2 CREATE TABLE Statements',
        '3.3 Constraints Summary',
        '3.4 Sample Data (INSERT Statements)',
    ]),
    ('Phase 4: Query Implementation', [
        '4.1 Basic SELECT Queries',
        '4.2 WHERE Clause Filtering',
        '4.3 GROUP BY & Aggregate Functions',
        '4.4 ORDER BY Sorting',
        '4.5 JOIN Operations',
        '4.6 Subqueries',
        '4.7 Views',
    ]),
    ('Phase 5: Advanced Database Concepts', [
        '5.1 Stored Procedures',
        '5.2 Triggers',
        '5.3 Transactions',
        '5.4 Indexing',
        '5.5 Normalization (1NF to 3NF)',
        '5.6 Role-Based Access Control (RBAC)',
    ]),
    ('Phase 6: Frontend Integration', [
        '6.1 Technology Stack',
        '6.2 Architecture Overview',
        '6.3 React Forms & Database Connectivity',
        '6.4 Real-Time Updates (Socket.io)',
        '6.5 API Endpoints Summary',
    ]),
]

for phase, items in toc_items:
    p = doc.add_paragraph()
    run = p.add_run(phase)
    run.bold = True
    run.font.size = Pt(12)
    run.font.name = 'Times New Roman'
    for item in items:
        p = doc.add_paragraph()
        p.paragraph_format.left_indent = Cm(1.27)
        run = p.add_run(item)
        run.font.size = Pt(11)
        run.font.name = 'Times New Roman'

doc.add_page_break()


# ═══════════════════════════════════════════════════════════════
# PHASE 1: REQUIREMENT ANALYSIS
# ═══════════════════════════════════════════════════════════════
doc.add_heading('Phase 1: Requirement Analysis', level=1)

# 1.1
doc.add_heading('1.1 Problem Statement', level=2)
doc.add_paragraph(
    'Educational institutions face significant challenges in managing student attendance manually. '
    'Paper-based systems are error-prone, time-consuming, and lack real-time visibility. '
    'Teachers spend excessive time on administrative tasks, and administrators struggle to generate '
    'accurate attendance reports. Students have no immediate access to their attendance records. '
    'There is a need for an automated, role-based attendance management system that provides '
    'real-time tracking, comprehensive reporting, and secure multi-user access.'
)

# 1.2
doc.add_heading('1.2 System Purpose & Scope', level=2)
doc.add_paragraph(
    'The Student Attendance Management System (SAMS) is a full-stack web application designed to '
    'digitize and streamline the attendance tracking process. The system supports three distinct '
    'user roles — Admin, Teacher, and Student — each with role-specific dashboards and functionalities.'
)
doc.add_paragraph('Key objectives of the system include:')
add_bullet(doc, 'Provide a centralized platform for attendance marking, tracking, and reporting')
add_bullet(doc, 'Implement role-based access control (RBAC) to ensure data security and privacy')
add_bullet(doc, 'Enable real-time attendance updates via WebSocket (Socket.io) integration')
add_bullet(doc, 'Support subject-wise attendance tracking per class')
add_bullet(doc, 'Generate attendance statistics with percentage calculations')
add_bullet(doc, 'Allow CSV export of attendance reports for offline analysis')
add_bullet(doc, 'Provide responsive UI accessible across desktop, tablet, and mobile devices')

# 1.3
doc.add_heading('1.3 User Roles & Permissions', level=2)

add_table(doc,
    ['Role', 'Description', 'Key Permissions'],
    [
        ['Admin', 'System administrator with full access', 'Manage users, classes, subjects, assign teachers, view all attendance, export reports, CRUD all entities'],
        ['Teacher', 'Faculty member assigned to specific class-subjects', 'Mark/update attendance for assigned classes & subjects, view attendance for assigned students, export attendance, dashboard with scoped stats'],
        ['Student', 'Enrolled student in a specific class', 'View own attendance records with subject-wise breakdown, view overall attendance percentage, access personal dashboard'],
    ]
)

# 1.4
doc.add_heading('1.4 Functional Requirements', level=2)

doc.add_heading('Authentication & Authorization', level=3)
add_bullet(doc, 'User registration with role assignment (Admin creates users)')
add_bullet(doc, 'Secure login with JWT access tokens and refresh tokens')
add_bullet(doc, 'Password hashing using bcrypt (12 salt rounds)')
add_bullet(doc, 'Token refresh mechanism for seamless session management')
add_bullet(doc, 'Role-based route protection on both backend and frontend')

doc.add_heading('Attendance Management', level=3)
add_bullet(doc, 'Mark attendance for entire class with subject selection (bulk operation)')
add_bullet(doc, 'Status options: Present, Absent, Late')
add_bullet(doc, 'Upsert logic — update if attendance already marked for same student-class-subject-date')
add_bullet(doc, 'Teacher can only mark attendance for assigned class-subject combinations')
add_bullet(doc, 'Real-time notification to students when attendance is marked (via Socket.io)')
add_bullet(doc, 'Edit individual attendance records with role validation')
add_bullet(doc, 'Export attendance data as CSV with date range and class filters')

doc.add_heading('Class & Subject Management', level=3)
add_bullet(doc, 'CRUD operations for classes (class_name + section)')
add_bullet(doc, 'CRUD operations for subjects')
add_bullet(doc, 'Assign subjects to classes with teacher allocation (ClassSubject junction table)')
add_bullet(doc, 'Bulk subject assignment to a class')
add_bullet(doc, 'Assign/reassign students to classes')

doc.add_heading('Dashboard & Reporting', level=3)
add_bullet(doc, 'Role-scoped dashboard with key statistics')
add_bullet(doc, 'Today\'s attendance summary (present/absent/late counts and percentage)')
add_bullet(doc, 'Weekly attendance trend chart')
add_bullet(doc, 'Student-wise attendance with subject-wise breakdown and percentages')
add_bullet(doc, 'Date range filtering for attendance queries')

# 1.5
doc.add_heading('1.5 Non-Functional Requirements', level=2)
add_bullet(doc, 'Security: JWT-based authentication, bcrypt password hashing, input validation using express-validator')
add_bullet(doc, 'Performance: MySQL connection pooling (max 10 connections), efficient Sequelize queries with selective includes')
add_bullet(doc, 'Scalability: Modular MVC architecture, separate route/controller/model layers')
add_bullet(doc, 'Real-time: Socket.io for live attendance updates with JWT-authenticated WebSocket connections')
add_bullet(doc, 'Responsiveness: Tailwind CSS with mobile-first design (breakpoints: sm, md, lg, xl)')
add_bullet(doc, 'Usability: Toast notifications, loading states, intuitive navigation')

# 1.6
doc.add_heading('1.6 Input/Output Specification', level=2)

doc.add_heading('System Inputs', level=3)
add_table(doc,
    ['Input', 'Source', 'Data Type', 'Validation'],
    [
        ['User credentials', 'Login form', 'email (STRING 150), password (STRING 255)', 'Email format, non-empty password'],
        ['Attendance records', 'Teacher form', 'student_id (INT), status (ENUM)', 'Valid student, valid status (present/absent/late)'],
        ['Class details', 'Admin form', 'class_name (STRING 50), section (STRING 10)', 'Non-empty, trimmed strings'],
        ['Subject details', 'Admin form', 'subject_name (STRING 100)', 'Non-empty, trimmed string'],
        ['Date range filter', 'Filter form', 'from (DATE), to (DATE)', 'Valid ISO date format'],
    ]
)

doc.add_heading('System Outputs', level=3)
add_table(doc,
    ['Output', 'Destination', 'Format'],
    [
        ['Dashboard statistics', 'Dashboard page', 'JSON → React state → UI cards and charts'],
        ['Attendance records', 'Attendance page', 'JSON → Table/Card view with status badges'],
        ['Attendance stats', 'Student view', 'JSON with overall %, subject-wise breakdown'],
        ['CSV export', 'File download', 'CSV file with student name, roll no, class, subject, date, status'],
        ['Real-time notifications', 'Student dashboard', 'Socket.io events → Toast notifications'],
    ]
)

doc.add_page_break()


# ═══════════════════════════════════════════════════════════════
# PHASE 2: SYSTEM DESIGN
# ═══════════════════════════════════════════════════════════════
doc.add_heading('Phase 2: System Design', level=1)

# 2.1
doc.add_heading('2.1 Entity Identification', level=2)
doc.add_paragraph(
    'Based on the requirement analysis, the following entities have been identified for the '
    'database design of the Student Attendance Management System:'
)

add_table(doc,
    ['Entity', 'Description', 'Key Attributes'],
    [
        ['User', 'Base entity for all system users (admin, teacher, student)', 'id, name, email, password, role, refreshToken'],
        ['Student', 'Extended profile for users with role = student', 'id, user_id (FK), roll_number, class_id (FK)'],
        ['Teacher', 'Extended profile for users with role = teacher', 'id, user_id (FK)'],
        ['Class', 'Academic class/section grouping', 'id, class_name, section'],
        ['Subject', 'Academic subject offered', 'id, subject_name'],
        ['ClassSubject', 'Junction entity linking Class, Subject, and Teacher', 'id, class_id (FK), subject_id (FK), teacher_id (FK)'],
        ['Attendance', 'Daily attendance record per student per subject', 'id, student_id (FK), class_id (FK), subject_id (FK), date, status, marked_by (FK)'],
    ]
)

# 2.2
doc.add_heading('2.2 Entity-Relationship (ER) Diagram', level=2)
doc.add_paragraph(
    'The following ER diagram describes the relationships between all entities in the system. '
    'The diagram uses standard notation with rectangles for entities, ovals for attributes, '
    'diamonds for relationships, and lines indicating cardinality.'
)
doc.add_paragraph()

# Textual ER Diagram representation
er_diagram = """
┌──────────────────────────────────────────────────────────────────────────┐
│                        ER DIAGRAM                                        │
│                                                                          │
│    ┌──────────┐     1:1      ┌──────────┐                               │
│    │   USER   │─────────────▶│ STUDENT  │                               │
│    │          │              │          │──┐                             │
│    │ id (PK)  │     1:1      │ user_id  │  │                             │
│    │ name     │─────────┐   │ roll_no  │  │  N:1                        │
│    │ email    │         │   │ class_id │  │                              │
│    │ password │         ▼   └──────────┘  │                              │
│    │ role     │   ┌──────────┐            │                              │
│    │          │   │ TEACHER  │            │                              │
│    └────┬─────┘   │          │            │                              │
│         │         │ user_id  │──┐         │                              │
│         │         └──────────┘  │ 1:N     │                              │
│         │ marked_by             │         │                              │
│         │ (FK)                  │         │ student_id (FK)              │
│         ▼                       ▼         ▼                              │
│    ┌──────────────┐     ┌──────────────┐                                │
│    │  ATTENDANCE   │     │ CLASS_SUBJECT │                               │
│    │              │     │ (Junction)   │                                 │
│    │ id (PK)      │     │              │                                │
│    │ student_id   │     │ class_id (FK)│                                │
│    │ class_id     │     │ subject_id   │                                │
│    │ subject_id   │     │ teacher_id   │                                │
│    │ date         │     └──────┬───────┘                                │
│    │ status       │            │                                         │
│    │ marked_by    │         N:M (through junction)                      │
│    └──────────────┘            │                                        │
│             ▲            ┌─────┴─────┐                                  │
│         N:1 │            │           │                                  │
│             │       ┌────┴───┐  ┌────┴────┐                             │
│        ┌────┴───┐   │  CLASS │  │ SUBJECT │                             │
│        │  CLASS │   │        │  │         │                             │
│        │        │   │ id(PK) │  │ id (PK) │                             │
│        │ id(PK) │   │ name   │  │ name    │                             │
│        │ name   │   │ section│  └─────────┘                             │
│        │ section│   └────────┘                                          │
│        └────────┘                                                        │
└──────────────────────────────────────────────────────────────────────────┘
"""
add_code_block(doc, er_diagram, Pt(8))

# 2.3
doc.add_heading('2.3 Relationship Mapping', level=2)

doc.add_heading('One-to-One Relationships', level=3)
add_table(doc,
    ['Relationship', 'Parent Entity', 'Child Entity', 'Foreign Key', 'Cascade'],
    [
        ['User → Student', 'User', 'Student', 'student.user_id → user.id', 'ON DELETE CASCADE'],
        ['User → Teacher', 'User', 'Teacher', 'teacher.user_id → user.id', 'ON DELETE CASCADE'],
    ]
)

doc.add_heading('One-to-Many Relationships', level=3)
add_table(doc,
    ['Relationship', 'One Side', 'Many Side', 'Foreign Key'],
    [
        ['Class → Students', 'Class', 'Student', 'student.class_id → class.id'],
        ['Class → Attendance', 'Class', 'Attendance', 'attendance.class_id → class.id'],
        ['Student → Attendance', 'Student', 'Attendance', 'attendance.student_id → student.id'],
        ['Subject → Attendance', 'Subject', 'Attendance', 'attendance.subject_id → subject.id'],
        ['User → Attendance', 'User', 'Attendance', 'attendance.marked_by → user.id'],
        ['Teacher → ClassSubject', 'Teacher', 'ClassSubject', 'class_subject.teacher_id → teacher.id'],
    ]
)

doc.add_heading('Many-to-Many Relationships', level=3)
add_table(doc,
    ['Relationship', 'Entity A', 'Entity B', 'Junction Table', 'Additional FK'],
    [
        ['Class ↔ Subject', 'Class', 'Subject', 'ClassSubject (class_subjects)', 'teacher_id → teacher.id'],
    ]
)

# 2.4
doc.add_heading('2.4 Cardinality Summary', level=2)
add_table(doc,
    ['Relationship', 'Cardinality', 'Participation'],
    [
        ['User — Student', '1:1', 'User(partial), Student(total)'],
        ['User — Teacher', '1:1', 'User(partial), Teacher(total)'],
        ['Class — Student', '1:N', 'Class(partial), Student(partial)'],
        ['Class — Subject', 'M:N', 'Through ClassSubject junction table'],
        ['Student — Attendance', '1:N', 'Student(partial), Attendance(total)'],
        ['Class — Attendance', '1:N', 'Class(partial), Attendance(total)'],
        ['Subject — Attendance', '1:N', 'Subject(partial), Attendance(total)'],
        ['Teacher — ClassSubject', '1:N', 'Teacher(partial), ClassSubject(partial)'],
        ['User — Attendance (marked_by)', '1:N', 'User(partial), Attendance(partial)'],
    ]
)

doc.add_page_break()


# ═══════════════════════════════════════════════════════════════
# PHASE 3: DATABASE IMPLEMENTATION
# ═══════════════════════════════════════════════════════════════
doc.add_heading('Phase 3: Database Implementation', level=1)

# 3.1
doc.add_heading('3.1 Database Schema Overview', level=2)
doc.add_paragraph(
    'The system uses MySQL as the relational database management system, accessed through '
    'Sequelize ORM (v6.37) in Node.js. The ORM provides model definitions that map directly '
    'to MySQL tables with automatic migration support.'
)
doc.add_paragraph('Database Configuration:')
add_bullet(doc, 'Database Engine: MySQL (via mysql2 driver)')
add_bullet(doc, 'ORM: Sequelize v6.37')
add_bullet(doc, 'Connection Pooling: max 10 connections, acquire timeout 30s, idle timeout 10s')
add_bullet(doc, 'Sync Mode: ALTER (adds/modifies columns without dropping data)')

# 3.2
doc.add_heading('3.2 CREATE TABLE Statements', level=2)

doc.add_heading('Table: users', level=3)
add_code_block(doc, """CREATE TABLE users (
    id          INT             AUTO_INCREMENT PRIMARY KEY,
    name        VARCHAR(100)    NOT NULL,
    email       VARCHAR(150)    NOT NULL UNIQUE,
    password    VARCHAR(255)    NOT NULL,
    role        ENUM('admin', 'teacher', 'student') NOT NULL DEFAULT 'student',
    refreshToken TEXT           NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);""")

doc.add_heading('Table: students', level=3)
add_code_block(doc, """CREATE TABLE students (
    id          INT             AUTO_INCREMENT PRIMARY KEY,
    user_id     INT             NOT NULL,
    roll_number VARCHAR(20)     NOT NULL UNIQUE,
    class_id    INT             NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_student_user  FOREIGN KEY (user_id)  REFERENCES users(id)   ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_student_class FOREIGN KEY (class_id) REFERENCES classes(id)  ON DELETE SET NULL ON UPDATE CASCADE
);""")

doc.add_heading('Table: teachers', level=3)
add_code_block(doc, """CREATE TABLE teachers (
    id          INT             AUTO_INCREMENT PRIMARY KEY,
    user_id     INT             NOT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_teacher_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE
);""")

doc.add_heading('Table: classes', level=3)
add_code_block(doc, """CREATE TABLE classes (
    id          INT             AUTO_INCREMENT PRIMARY KEY,
    class_name  VARCHAR(50)     NOT NULL,
    section     VARCHAR(10)     NOT NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);""")

doc.add_heading('Table: subjects', level=3)
add_code_block(doc, """CREATE TABLE subjects (
    id              INT             AUTO_INCREMENT PRIMARY KEY,
    subject_name    VARCHAR(100)    NOT NULL,
    created_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at      DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
);""")

doc.add_heading('Table: class_subjects (Junction Table)', level=3)
add_code_block(doc, """CREATE TABLE class_subjects (
    id          INT             AUTO_INCREMENT PRIMARY KEY,
    class_id    INT             NOT NULL,
    subject_id  INT             NOT NULL,
    teacher_id  INT             NULL,
    
    CONSTRAINT fk_cs_class   FOREIGN KEY (class_id)   REFERENCES classes(id)  ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_cs_subject FOREIGN KEY (subject_id) REFERENCES subjects(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_cs_teacher FOREIGN KEY (teacher_id) REFERENCES teachers(id) ON DELETE SET NULL ON UPDATE CASCADE
);""")

doc.add_heading('Table: attendance', level=3)
add_code_block(doc, """CREATE TABLE attendance (
    id          INT             AUTO_INCREMENT PRIMARY KEY,
    student_id  INT             NOT NULL,
    class_id    INT             NOT NULL,
    subject_id  INT             NULL,
    date        DATE            NOT NULL,
    status      ENUM('present', 'absent', 'late') NOT NULL DEFAULT 'present',
    marked_by   INT             NULL,
    created_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at  DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    
    CONSTRAINT fk_att_student  FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_att_class    FOREIGN KEY (class_id)   REFERENCES classes(id)   ON DELETE CASCADE ON UPDATE CASCADE,
    CONSTRAINT fk_att_subject  FOREIGN KEY (subject_id) REFERENCES subjects(id)  ON DELETE SET NULL ON UPDATE CASCADE,
    CONSTRAINT fk_att_marker   FOREIGN KEY (marked_by)  REFERENCES users(id)     ON DELETE SET NULL ON UPDATE CASCADE,
    
    UNIQUE INDEX unique_attendance (student_id, class_id, subject_id, date)
);""")

# 3.3
doc.add_heading('3.3 Constraints Summary', level=2)

doc.add_heading('Primary Key Constraints', level=3)
add_table(doc,
    ['Table', 'Column', 'Type'],
    [
        ['users', 'id', 'INT AUTO_INCREMENT'],
        ['students', 'id', 'INT AUTO_INCREMENT'],
        ['teachers', 'id', 'INT AUTO_INCREMENT'],
        ['classes', 'id', 'INT AUTO_INCREMENT'],
        ['subjects', 'id', 'INT AUTO_INCREMENT'],
        ['class_subjects', 'id', 'INT AUTO_INCREMENT'],
        ['attendance', 'id', 'INT AUTO_INCREMENT'],
    ]
)

doc.add_heading('Foreign Key Constraints', level=3)
add_table(doc,
    ['Table', 'Column', 'References', 'On Delete', 'On Update'],
    [
        ['students', 'user_id', 'users(id)', 'CASCADE', 'CASCADE'],
        ['students', 'class_id', 'classes(id)', 'SET NULL', 'CASCADE'],
        ['teachers', 'user_id', 'users(id)', 'CASCADE', 'CASCADE'],
        ['class_subjects', 'class_id', 'classes(id)', 'CASCADE', 'CASCADE'],
        ['class_subjects', 'subject_id', 'subjects(id)', 'CASCADE', 'CASCADE'],
        ['class_subjects', 'teacher_id', 'teachers(id)', 'SET NULL', 'CASCADE'],
        ['attendance', 'student_id', 'students(id)', 'CASCADE', 'CASCADE'],
        ['attendance', 'class_id', 'classes(id)', 'CASCADE', 'CASCADE'],
        ['attendance', 'subject_id', 'subjects(id)', 'SET NULL', 'CASCADE'],
        ['attendance', 'marked_by', 'users(id)', 'SET NULL', 'CASCADE'],
    ]
)

doc.add_heading('Unique Constraints', level=3)
add_table(doc,
    ['Table', 'Column(s)', 'Constraint Name'],
    [
        ['users', 'email', 'UNIQUE on email column'],
        ['students', 'roll_number', 'UNIQUE on roll_number column'],
        ['attendance', 'student_id, class_id, subject_id, date', 'unique_attendance (Composite)'],
    ]
)

doc.add_heading('NOT NULL Constraints', level=3)
add_table(doc,
    ['Table', 'NOT NULL Columns'],
    [
        ['users', 'name, email, password, role, created_at, updated_at'],
        ['students', 'user_id, roll_number'],
        ['teachers', 'user_id'],
        ['classes', 'class_name, section'],
        ['subjects', 'subject_name'],
        ['class_subjects', 'class_id, subject_id'],
        ['attendance', 'student_id, class_id, date, status'],
    ]
)

doc.add_heading('CHECK / ENUM Constraints', level=3)
add_table(doc,
    ['Table', 'Column', 'Allowed Values', 'Default'],
    [
        ['users', 'role', "\'admin\', \'teacher\', \'student\'", "'student'"],
        ['attendance', 'status', "\'present\', \'absent\', \'late\'", "'present'"],
    ]
)

# 3.4
doc.add_heading('3.4 Sample Data (INSERT Statements)', level=2)

doc.add_heading('Insert Admin User', level=3)
add_code_block(doc, """INSERT INTO users (name, email, password, role) VALUES 
('Admin User', 'admin@attendance.com', '$2a$12$...hashed...', 'admin');""")

doc.add_heading('Insert Classes', level=3)
add_code_block(doc, """INSERT INTO classes (class_name, section) VALUES 
('10th Grade', 'A'),
('10th Grade', 'B'),
('12th Grade', 'A');""")

doc.add_heading('Insert Subjects', level=3)
add_code_block(doc, """INSERT INTO subjects (subject_name) VALUES 
('Mathematics'),
('Physics'),
('English'),
('Chemistry');""")

doc.add_heading('Insert Teachers', level=3)
add_code_block(doc, """-- Create teacher users
INSERT INTO users (name, email, password, role) VALUES 
('John Smith', 'john@attendance.com', '$2a$12$...hashed...', 'teacher'),
('Sarah Johnson', 'sarah@attendance.com', '$2a$12$...hashed...', 'teacher');

-- Create teacher profiles
INSERT INTO teachers (user_id) VALUES (2), (3);""")

doc.add_heading('Insert Class-Subject Assignments', level=3)
add_code_block(doc, """INSERT INTO class_subjects (class_id, subject_id, teacher_id) VALUES 
(1, 1, 1),   -- 10th A - Mathematics - John Smith
(1, 2, 2),   -- 10th A - Physics - Sarah Johnson
(1, 3, 1),   -- 10th A - English - John Smith
(2, 1, 2),   -- 10th B - Mathematics - Sarah Johnson
(2, 4, 1),   -- 10th B - Chemistry - John Smith
(3, 2, 2),   -- 12th A - Physics - Sarah Johnson
(3, 3, 1);   -- 12th A - English - John Smith""")

doc.add_heading('Insert Students', level=3)
add_code_block(doc, """-- Create student users
INSERT INTO users (name, email, password, role) VALUES 
('Alice Brown', 'alice.brown@attendance.com', '$2a$12$...hashed...', 'student'),
('Bob Wilson', 'bob.wilson@attendance.com', '$2a$12$...hashed...', 'student'),
('Charlie Davis', 'charlie.davis@attendance.com', '$2a$12$...hashed...', 'student'),
('Diana Martinez', 'diana.martinez@attendance.com', '$2a$12$...hashed...', 'student');

-- Create student profiles
INSERT INTO students (user_id, roll_number, class_id) VALUES 
(4, 'STU0004', 1),   -- Alice Brown → 10th A
(5, 'STU0005', 1),   -- Bob Wilson → 10th A
(6, 'STU0006', 2),   -- Charlie Davis → 10th B
(7, 'STU0007', 2);   -- Diana Martinez → 10th B""")

doc.add_heading('Insert Attendance Records', level=3)
add_code_block(doc, """INSERT INTO attendance (student_id, class_id, subject_id, date, status, marked_by) VALUES 
(1, 1, 1, '2025-01-15', 'present', 2),
(2, 1, 1, '2025-01-15', 'present', 2),
(3, 2, 1, '2025-01-15', 'absent', 3),
(4, 2, 4, '2025-01-15', 'late', 2),
(1, 1, 2, '2025-01-15', 'present', 3),
(2, 1, 2, '2025-01-15', 'late', 3);""")

doc.add_page_break()


# ═══════════════════════════════════════════════════════════════
# PHASE 4: QUERY IMPLEMENTATION
# ═══════════════════════════════════════════════════════════════
doc.add_heading('Phase 4: Query Implementation', level=1)
doc.add_paragraph(
    'This section demonstrates the SQL queries used in the application. While the application '
    'uses Sequelize ORM for database operations, the equivalent raw SQL queries are shown below '
    'for documentation and understanding purposes.'
)

# 4.1
doc.add_heading('4.1 Basic SELECT Queries', level=2)

doc.add_heading('Q1: Retrieve all users', level=3)
add_code_block(doc, """SELECT id, name, email, role, created_at, updated_at 
FROM users;""")

doc.add_heading('Q2: Retrieve all classes with sections', level=3)
add_code_block(doc, """SELECT id, class_name, section 
FROM classes;""")

doc.add_heading('Q3: Retrieve all subjects', level=3)
add_code_block(doc, """SELECT id, subject_name 
FROM subjects;""")

doc.add_heading('Q4: Retrieve all students with roll numbers', level=3)
add_code_block(doc, """SELECT s.id, u.name, s.roll_number, s.class_id 
FROM students s 
JOIN users u ON s.user_id = u.id;""")

doc.add_heading('Q5: Get today\'s attendance records', level=3)
add_code_block(doc, """SELECT a.id, a.student_id, a.class_id, a.subject_id, a.date, a.status
FROM attendance a
WHERE a.date = CURDATE();""")

# 4.2
doc.add_heading('4.2 WHERE Clause Filtering', level=2)

doc.add_heading('Q6: Find users by role', level=3)
add_code_block(doc, """SELECT id, name, email, role 
FROM users 
WHERE role = 'teacher';""")

doc.add_heading('Q7: Search users by name (pattern matching)', level=3)
add_code_block(doc, """SELECT id, name, email, role 
FROM users 
WHERE name LIKE '%john%';

-- Equivalent Sequelize:
-- User.findAll({ where: { name: { [Op.like]: '%john%' } } })""")

doc.add_heading('Q8: Find students in a specific class', level=3)
add_code_block(doc, """SELECT s.id, u.name, s.roll_number 
FROM students s 
JOIN users u ON s.user_id = u.id 
WHERE s.class_id = 1;""")

doc.add_heading('Q9: Filter attendance by date range', level=3)
add_code_block(doc, """SELECT a.id, a.student_id, a.date, a.status 
FROM attendance a 
WHERE a.date BETWEEN '2025-01-01' AND '2025-01-31'
  AND a.class_id = 1;

-- Equivalent Sequelize:
-- Attendance.findAll({
--   where: {
--     date: { [Op.between]: [from, to] },
--     class_id: 1
--   }
-- })""")

doc.add_heading('Q10: Find attendance for a specific student, class, subject, and date (Composite Key Lookup)', level=3)
add_code_block(doc, """SELECT * FROM attendance 
WHERE student_id = 1 
  AND class_id = 1 
  AND subject_id = 1 
  AND date = '2025-01-15';

-- Used by the upsert (findOrCreate) logic in the application""")

# 4.3
doc.add_heading('4.3 GROUP BY & Aggregate Functions', level=2)

doc.add_heading('Q11: Count students per class', level=3)
add_code_block(doc, """SELECT c.class_name, c.section, COUNT(s.id) AS student_count
FROM classes c
LEFT JOIN students s ON c.id = s.class_id
GROUP BY c.id, c.class_name, c.section;""")

doc.add_heading('Q12: Attendance summary by status for a class on a date', level=3)
add_code_block(doc, """SELECT a.status, COUNT(a.id) AS count
FROM attendance a
WHERE a.class_id = 1 AND a.date = CURDATE()
GROUP BY a.status;""")

doc.add_heading('Q13: Weekly attendance trends (used in Dashboard)', level=3)
add_code_block(doc, """SELECT a.date, a.status, COUNT(a.id) AS count
FROM attendance a
WHERE a.date >= DATE_SUB(CURDATE(), INTERVAL 7 DAY)
GROUP BY a.date, a.status
ORDER BY a.date ASC;

-- Equivalent Sequelize:
-- Attendance.findAll({
--   where: { date: { [Op.gte]: weekAgo } },
--   attributes: ['date', 'status', [sequelize.fn('COUNT', sequelize.col('id')), 'count']],
--   group: ['date', 'status'],
--   order: [['date', 'ASC']],
--   raw: true
-- })""")

doc.add_heading('Q14: Student attendance percentage calculation', level=3)
add_code_block(doc, """SELECT 
    COUNT(*) AS total,
    SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present,
    SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent,
    SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late,
    ROUND(
        (SUM(CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(*)) * 100, 1
    ) AS percentage
FROM attendance
WHERE student_id = 1;""")

doc.add_heading('Q15: Subject-wise attendance breakdown for a student', level=3)
add_code_block(doc, """SELECT 
    sub.subject_name,
    COUNT(a.id) AS total,
    SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present,
    SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent,
    SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late,
    ROUND(
        (SUM(CASE WHEN a.status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(a.id)) * 100, 1
    ) AS percentage
FROM attendance a
JOIN subjects sub ON a.subject_id = sub.id
WHERE a.student_id = 1
GROUP BY a.subject_id, sub.subject_name;""")

# 4.4
doc.add_heading('4.4 ORDER BY Sorting', level=2)

doc.add_heading('Q16: List students ordered by name', level=3)
add_code_block(doc, """SELECT u.name, s.roll_number, c.class_name, c.section
FROM students s
JOIN users u ON s.user_id = u.id
LEFT JOIN classes c ON s.class_id = c.id
ORDER BY u.name ASC;""")

doc.add_heading('Q17: Attendance records sorted by date (descending)', level=3)
add_code_block(doc, """SELECT a.date, u.name, a.status 
FROM attendance a
JOIN students s ON a.student_id = s.id
JOIN users u ON s.user_id = u.id
WHERE a.class_id = 1
ORDER BY a.date DESC, u.name ASC;""")

doc.add_heading('Q18: Classes ordered by name and section', level=3)
add_code_block(doc, """SELECT id, class_name, section 
FROM classes 
ORDER BY class_name ASC, section ASC;""")

# 4.5
doc.add_heading('4.5 JOIN Operations', level=2)

doc.add_heading('Q19: INNER JOIN — Get students with their class details', level=3)
add_code_block(doc, """SELECT u.name, s.roll_number, c.class_name, c.section
FROM students s
INNER JOIN users u ON s.user_id = u.id
INNER JOIN classes c ON s.class_id = c.id;""")

doc.add_heading('Q20: LEFT JOIN — All classes with student count (including empty classes)', level=3)
add_code_block(doc, """SELECT c.class_name, c.section, COUNT(s.id) AS student_count
FROM classes c
LEFT JOIN students s ON c.id = s.class_id
GROUP BY c.id, c.class_name, c.section;""")

doc.add_heading('Q21: Multi-table JOIN — Attendance with student, class, subject, and marker details', level=3)
add_code_block(doc, """SELECT 
    a.id, a.date, a.status,
    u_student.name AS student_name,
    s.roll_number,
    c.class_name, c.section,
    sub.subject_name,
    u_marker.name AS marked_by_name
FROM attendance a
INNER JOIN students s ON a.student_id = s.id
INNER JOIN users u_student ON s.user_id = u_student.id
INNER JOIN classes c ON a.class_id = c.id
LEFT JOIN subjects sub ON a.subject_id = sub.id
LEFT JOIN users u_marker ON a.marked_by = u_marker.id;

-- Equivalent Sequelize:
-- Attendance.findAll({
--   include: [
--     { model: Student, include: [{ model: User, attributes: ['name'] }] },
--     { model: Class },
--     { model: Subject },
--     { model: User, as: 'marker', attributes: ['name'] }
--   ]
-- })""")

doc.add_heading('Q22: JOIN through Junction Table — Class subjects with teacher names', level=3)
add_code_block(doc, """SELECT 
    c.class_name, c.section,
    sub.subject_name,
    u.name AS teacher_name
FROM class_subjects cs
INNER JOIN classes c ON cs.class_id = c.id
INNER JOIN subjects sub ON cs.subject_id = sub.id
LEFT JOIN teachers t ON cs.teacher_id = t.id
LEFT JOIN users u ON t.user_id = u.id;""")

doc.add_heading('Q23: Self-referencing query — Teacher\'s assigned classes and subjects', level=3)
add_code_block(doc, """SELECT DISTINCT c.id, c.class_name, c.section
FROM class_subjects cs
INNER JOIN classes c ON cs.class_id = c.id
WHERE cs.teacher_id = 1;

-- Used to scope teacher's view to only their assigned classes""")

# 4.6
doc.add_heading('4.6 Subqueries', level=2)

doc.add_heading('Q24: Find students in classes assigned to a specific teacher', level=3)
add_code_block(doc, """SELECT u.name, s.roll_number
FROM students s
JOIN users u ON s.user_id = u.id
WHERE s.class_id IN (
    SELECT DISTINCT class_id 
    FROM class_subjects 
    WHERE teacher_id = 1
);

-- Equivalent Sequelize (used in userController.getUsers for teacher role):
-- const assignments = await ClassSubject.findAll({
--   where: { teacher_id: req.user.teacher.id },
--   attributes: ['class_id']
-- });
-- const classIds = [...new Set(assignments.map(a => a.class_id))];
-- Student.findAll({ where: { class_id: { [Op.in]: classIds } } })""")

doc.add_heading('Q25: Find users who have never marked attendance', level=3)
add_code_block(doc, """SELECT u.name, u.email, u.role
FROM users u
WHERE u.role = 'teacher'
  AND u.id NOT IN (
    SELECT DISTINCT marked_by 
    FROM attendance 
    WHERE marked_by IS NOT NULL
);""")

doc.add_heading('Q26: Students with attendance below 75%', level=3)
add_code_block(doc, """SELECT u.name, s.roll_number, sub.percentage
FROM (
    SELECT 
        student_id,
        ROUND(
            SUM(CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1
        ) AS percentage
    FROM attendance
    GROUP BY student_id
    HAVING percentage < 75.0
) sub
JOIN students s ON sub.student_id = s.id
JOIN users u ON s.user_id = u.id;""")

doc.add_heading('Q27: Classes with highest average attendance', level=3)
add_code_block(doc, """SELECT c.class_name, c.section,
    ROUND(
        SUM(CASE WHEN a.status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1
    ) AS avg_attendance
FROM attendance a
JOIN classes c ON a.class_id = c.id
GROUP BY a.class_id, c.class_name, c.section
ORDER BY avg_attendance DESC;""")

# 4.7
doc.add_heading('4.7 Views', level=2)

doc.add_heading('V1: View — Student Attendance Overview', level=3)
add_code_block(doc, """CREATE VIEW vw_student_attendance_overview AS
SELECT 
    u.name AS student_name,
    s.roll_number,
    c.class_name,
    c.section,
    COUNT(a.id) AS total_classes,
    SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present_count,
    SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent_count,
    SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late_count,
    ROUND(
        SUM(CASE WHEN a.status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1
    ) AS attendance_percentage
FROM attendance a
JOIN students s ON a.student_id = s.id
JOIN users u ON s.user_id = u.id
JOIN classes c ON a.class_id = c.id
GROUP BY s.id, u.name, s.roll_number, c.class_name, c.section;

-- Usage:
SELECT * FROM vw_student_attendance_overview 
WHERE attendance_percentage < 75;""")

doc.add_heading('V2: View — Class-Subject-Teacher Mapping', level=3)
add_code_block(doc, """CREATE VIEW vw_class_subject_teacher AS
SELECT 
    c.id AS class_id,
    c.class_name,
    c.section,
    sub.id AS subject_id,
    sub.subject_name,
    t.id AS teacher_id,
    u.name AS teacher_name
FROM class_subjects cs
JOIN classes c ON cs.class_id = c.id
JOIN subjects sub ON cs.subject_id = sub.id
LEFT JOIN teachers t ON cs.teacher_id = t.id
LEFT JOIN users u ON t.user_id = u.id;

-- Usage:
SELECT * FROM vw_class_subject_teacher 
WHERE teacher_name = 'John Smith';""")

doc.add_heading('V3: View — Daily Attendance Summary', level=3)
add_code_block(doc, """CREATE VIEW vw_daily_attendance_summary AS
SELECT 
    a.date,
    c.class_name,
    c.section,
    sub.subject_name,
    COUNT(*) AS total_students,
    SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present,
    SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent,
    SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late,
    ROUND(
        SUM(CASE WHEN a.status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1
    ) AS attendance_rate
FROM attendance a
JOIN classes c ON a.class_id = c.id
LEFT JOIN subjects sub ON a.subject_id = sub.id
GROUP BY a.date, a.class_id, a.subject_id, c.class_name, c.section, sub.subject_name;

-- Usage:
SELECT * FROM vw_daily_attendance_summary 
WHERE date = CURDATE() 
ORDER BY attendance_rate ASC;""")

doc.add_page_break()


# ═══════════════════════════════════════════════════════════════
# PHASE 5: ADVANCED DATABASE CONCEPTS
# ═══════════════════════════════════════════════════════════════
doc.add_heading('Phase 5: Advanced Database Concepts', level=1)

# 5.1
doc.add_heading('5.1 Stored Procedures', level=2)

doc.add_heading('SP1: Mark Bulk Attendance', level=3)
doc.add_paragraph(
    'This stored procedure marks attendance for multiple students in a single transaction, '
    'using UPSERT (INSERT ... ON DUPLICATE KEY UPDATE) logic.'
)
add_code_block(doc, """DELIMITER //

CREATE PROCEDURE sp_mark_attendance(
    IN p_class_id INT,
    IN p_subject_id INT,
    IN p_date DATE,
    IN p_marked_by INT,
    IN p_student_id INT,
    IN p_status ENUM('present', 'absent', 'late')
)
BEGIN
    INSERT INTO attendance (student_id, class_id, subject_id, date, status, marked_by, created_at, updated_at)
    VALUES (p_student_id, p_class_id, p_subject_id, p_date, p_status, p_marked_by, NOW(), NOW())
    ON DUPLICATE KEY UPDATE 
        status = p_status,
        marked_by = p_marked_by,
        updated_at = NOW();
END //

DELIMITER ;

-- Usage:
CALL sp_mark_attendance(1, 1, '2025-01-15', 2, 1, 'present');
CALL sp_mark_attendance(1, 1, '2025-01-15', 2, 2, 'absent');""")

doc.add_heading('SP2: Get Student Attendance Report', level=3)
add_code_block(doc, """DELIMITER //

CREATE PROCEDURE sp_student_attendance_report(
    IN p_student_id INT,
    IN p_from_date DATE,
    IN p_to_date DATE
)
BEGIN
    -- Overall statistics
    SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late,
        ROUND(
            SUM(CASE WHEN status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1
        ) AS percentage
    FROM attendance
    WHERE student_id = p_student_id
      AND (p_from_date IS NULL OR date >= p_from_date)
      AND (p_to_date IS NULL OR date <= p_to_date);

    -- Subject-wise breakdown
    SELECT 
        sub.subject_name,
        COUNT(a.id) AS total,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) AS present,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) AS absent,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) AS late,
        ROUND(
            SUM(CASE WHEN a.status IN ('present', 'late') THEN 1 ELSE 0 END) / COUNT(*) * 100, 1
        ) AS percentage
    FROM attendance a
    JOIN subjects sub ON a.subject_id = sub.id
    WHERE a.student_id = p_student_id
      AND (p_from_date IS NULL OR a.date >= p_from_date)
      AND (p_to_date IS NULL OR a.date <= p_to_date)
    GROUP BY a.subject_id, sub.subject_name;
END //

DELIMITER ;

-- Usage:
CALL sp_student_attendance_report(1, '2025-01-01', '2025-01-31');""")

doc.add_heading('SP3: Get Dashboard Statistics', level=3)
add_code_block(doc, """DELIMITER //

CREATE PROCEDURE sp_dashboard_stats(
    IN p_user_role VARCHAR(10),
    IN p_teacher_id INT
)
BEGIN
    DECLARE v_today DATE DEFAULT CURDATE();
    
    -- Total counts (scoped for teacher)
    IF p_user_role = 'teacher' AND p_teacher_id IS NOT NULL THEN
        SELECT 
            (SELECT COUNT(DISTINCT s.id) FROM students s 
             WHERE s.class_id IN (SELECT DISTINCT class_id FROM class_subjects WHERE teacher_id = p_teacher_id)
            ) AS total_students,
            (SELECT COUNT(DISTINCT class_id) FROM class_subjects WHERE teacher_id = p_teacher_id) AS total_classes;
    ELSE
        SELECT 
            (SELECT COUNT(*) FROM students) AS total_students,
            (SELECT COUNT(*) FROM classes) AS total_classes;
    END IF;
    
    -- Today's attendance summary
    SELECT 
        COUNT(*) AS total,
        SUM(CASE WHEN status = 'present' THEN 1 ELSE 0 END) AS present,
        SUM(CASE WHEN status = 'absent' THEN 1 ELSE 0 END) AS absent,
        SUM(CASE WHEN status = 'late' THEN 1 ELSE 0 END) AS late
    FROM attendance
    WHERE date = v_today;
END //

DELIMITER ;

-- Usage:
CALL sp_dashboard_stats('admin', NULL);
CALL sp_dashboard_stats('teacher', 1);""")

# 5.2
doc.add_heading('5.2 Triggers', level=2)

doc.add_heading('TR1: Trigger — Log Attendance Changes', level=3)
add_code_block(doc, """-- Audit log table
CREATE TABLE attendance_audit_log (
    id          INT AUTO_INCREMENT PRIMARY KEY,
    attendance_id INT NOT NULL,
    old_status  ENUM('present', 'absent', 'late'),
    new_status  ENUM('present', 'absent', 'late'),
    changed_by  INT,
    changed_at  DATETIME DEFAULT CURRENT_TIMESTAMP
);

DELIMITER //

CREATE TRIGGER trg_attendance_after_update
AFTER UPDATE ON attendance
FOR EACH ROW
BEGIN
    IF OLD.status <> NEW.status THEN
        INSERT INTO attendance_audit_log (attendance_id, old_status, new_status, changed_by, changed_at)
        VALUES (NEW.id, OLD.status, NEW.status, NEW.marked_by, NOW());
    END IF;
END //

DELIMITER ;""")

doc.add_heading('TR2: Trigger — Validate Student Class Before Attendance', level=3)
add_code_block(doc, """DELIMITER //

CREATE TRIGGER trg_attendance_before_insert
BEFORE INSERT ON attendance
FOR EACH ROW
BEGIN
    DECLARE v_student_class INT;
    
    SELECT class_id INTO v_student_class 
    FROM students 
    WHERE id = NEW.student_id;
    
    IF v_student_class IS NULL OR v_student_class <> NEW.class_id THEN
        SIGNAL SQLSTATE '45000'
        SET MESSAGE_TEXT = 'Student does not belong to the specified class';
    END IF;
END //

DELIMITER ;""")

doc.add_heading('TR3: Trigger — Auto-generate Roll Number', level=3)
add_code_block(doc, """DELIMITER //

CREATE TRIGGER trg_student_before_insert
BEFORE INSERT ON students
FOR EACH ROW
BEGIN
    IF NEW.roll_number IS NULL OR NEW.roll_number = '' THEN
        SET NEW.roll_number = CONCAT('STU', LPAD(NEW.user_id, 4, '0'));
    END IF;
END //

DELIMITER ;""")

# 5.3
doc.add_heading('5.3 Transactions', level=2)
doc.add_paragraph(
    'Transactions ensure data consistency when multiple related operations must succeed or fail '
    'together. The application uses transactions in several critical operations.'
)

doc.add_heading('Transaction 1: User Registration with Role-Specific Profile', level=3)
doc.add_paragraph(
    'When a new user is registered, the system must create both a user record AND a role-specific '
    'profile (student or teacher) atomically.'
)
add_code_block(doc, """-- SQL Transaction equivalent of the registration flow:
START TRANSACTION;

    -- Step 1: Create user
    INSERT INTO users (name, email, password, role) 
    VALUES ('New Student', 'new@attendance.com', '$2a$12$...hashed...', 'student');
    
    SET @new_user_id = LAST_INSERT_ID();
    
    -- Step 2: Create student profile
    INSERT INTO students (user_id, roll_number, class_id)
    VALUES (@new_user_id, CONCAT('STU', LPAD(@new_user_id, 4, '0')), 1);

COMMIT;

-- If any step fails:
-- ROLLBACK;

-- Equivalent Sequelize (used in authController.register):
-- const hashedPassword = await bcrypt.hash(password, 12);
-- const user = await User.create({ name, email, password: hashedPassword, role });
-- if (role === 'student') {
--   await Student.create({ user_id: user.id, roll_number, class_id });
-- }""")

doc.add_heading('Transaction 2: Bulk Attendance Marking', level=3)
doc.add_paragraph(
    'Marking attendance for an entire class must be atomic — either all records are saved, '
    'or none are (to prevent partial attendance data).'
)
add_code_block(doc, """-- SQL Transaction for bulk attendance:
START TRANSACTION;

    -- Mark attendance for each student using UPSERT
    INSERT INTO attendance (student_id, class_id, subject_id, date, status, marked_by, created_at, updated_at)
    VALUES (1, 1, 1, '2025-01-15', 'present', 2, NOW(), NOW())
    ON DUPLICATE KEY UPDATE status = 'present', marked_by = 2, updated_at = NOW();

    INSERT INTO attendance (student_id, class_id, subject_id, date, status, marked_by, created_at, updated_at)
    VALUES (2, 1, 1, '2025-01-15', 'absent', 2, NOW(), NOW())
    ON DUPLICATE KEY UPDATE status = 'absent', marked_by = 2, updated_at = NOW();

    INSERT INTO attendance (student_id, class_id, subject_id, date, status, marked_by, created_at, updated_at)
    VALUES (3, 1, 1, '2025-01-15', 'late', 2, NOW(), NOW())
    ON DUPLICATE KEY UPDATE status = 'late', marked_by = 2, updated_at = NOW();

COMMIT;

-- Equivalent Sequelize (used in attendanceController.markAttendance):
-- for (const record of records) {
--   await Attendance.findOrCreate({
--     where: { student_id: record.student_id, class_id, subject_id, date },
--     defaults: { status: record.status, marked_by: req.user.id }
--   });
--   // If found, update the existing record
-- }""")

doc.add_heading('Transaction 3: Delete User with Cascade', level=3)
add_code_block(doc, """-- SQL Transaction for cascading user deletion:
START TRANSACTION;

    -- Delete attendance records marked by this user  
    UPDATE attendance SET marked_by = NULL WHERE marked_by = @user_id;
    
    -- Delete student/teacher profile (handled by ON DELETE CASCADE on FK)
    -- Delete attendance records for student (handled by ON DELETE CASCADE)
    
    -- Delete the user (cascades to student/teacher via FK constraints)
    DELETE FROM users WHERE id = @user_id;

COMMIT;""")

# 5.4
doc.add_heading('5.4 Indexing', level=2)
doc.add_paragraph(
    'Indexes improve query performance by allowing the database engine to quickly locate rows '
    'without scanning the entire table. The system uses several types of indexes.'
)

doc.add_heading('Indexes in the System', level=3)
add_table(doc,
    ['Table', 'Index Name', 'Column(s)', 'Type', 'Purpose'],
    [
        ['users', 'PRIMARY', 'id', 'Primary Key (Clustered)', 'Unique identifier for each user'],
        ['users', 'email', 'email', 'Unique Index', 'Fast lookup by email during login; prevents duplicate emails'],
        ['students', 'PRIMARY', 'id', 'Primary Key (Clustered)', 'Unique identifier'],
        ['students', 'roll_number', 'roll_number', 'Unique Index', 'Fast lookup and uniqueness of roll numbers'],
        ['students', 'class_id', 'class_id', 'Foreign Key Index', 'Fast JOIN with classes table'],
        ['attendance', 'PRIMARY', 'id', 'Primary Key (Clustered)', 'Unique identifier'],
        ['attendance', 'unique_attendance', 'student_id, class_id, subject_id, date', 'Composite Unique Index', 'Prevents duplicate attendance; enables fast upsert lookups'],
        ['attendance', 'class_id', 'class_id', 'Foreign Key Index', 'Fast filtering by class'],
        ['attendance', 'subject_id', 'subject_id', 'Foreign Key Index', 'Fast filtering by subject'],
        ['attendance', 'marked_by', 'marked_by', 'Foreign Key Index', 'Track who marked attendance'],
        ['class_subjects', 'class_id', 'class_id', 'Foreign Key Index', 'Fast lookup of subjects per class'],
        ['class_subjects', 'teacher_id', 'teacher_id', 'Foreign Key Index', 'Fast lookup of teacher assignments'],
    ]
)

doc.add_heading('Additional Recommended Indexes', level=3)
add_code_block(doc, """-- Index on attendance.date for date-range queries (used in dashboard and reports)
CREATE INDEX idx_attendance_date ON attendance(date);

-- Composite index for teacher-scoped attendance queries
CREATE INDEX idx_attendance_class_subject_date ON attendance(class_id, subject_id, date);

-- Index for user role filtering
CREATE INDEX idx_users_role ON users(role);""")

doc.add_heading('Index Performance Impact', level=3)
add_table(doc,
    ['Query Pattern', 'Without Index', 'With Index', 'Index Used'],
    [
        ['Login (WHERE email = ?)', 'Full table scan O(n)', 'B-Tree lookup O(log n)', 'UNIQUE on email'],
        ['Attendance upsert check', 'Full table scan O(n)', 'Composite index O(log n)', 'unique_attendance'],
        ['Date range filter', 'Full table scan O(n)', 'Range scan O(log n + k)', 'idx_attendance_date'],
        ['Class attendance lookup', 'Full table scan O(n)', 'Indexed lookup O(log n)', 'FK index on class_id'],
    ]
)

# 5.5
doc.add_heading('5.5 Normalization (1NF to 3NF)', level=2)

doc.add_heading('First Normal Form (1NF)', level=3)
doc.add_paragraph(
    'A relation is in 1NF if all attributes contain only atomic (indivisible) values and '
    'each row is uniquely identifiable.'
)
doc.add_paragraph('Analysis of our schema:')
add_bullet(doc, 'All columns contain atomic values — no multi-valued or composite attributes')
add_bullet(doc, 'Each table has a primary key (id AUTO_INCREMENT) ensuring unique row identification')
add_bullet(doc, 'No repeating groups — subjects are in a separate table, not stored as comma-separated values in classes')
add_bullet(doc, 'ENUM types (role, status) store single atomic values')
doc.add_paragraph('Conclusion: All tables satisfy 1NF. ✓')

doc.add_heading('Second Normal Form (2NF)', level=3)
doc.add_paragraph(
    'A relation is in 2NF if it is in 1NF and every non-key attribute is fully functionally '
    'dependent on the entire primary key (no partial dependencies).'
)
doc.add_paragraph('Analysis:')
add_bullet(doc, 'All tables use a single-column surrogate primary key (id), so partial dependency on a composite key is impossible')
add_bullet(doc, 'The attendance table has a composite UNIQUE constraint (student_id, class_id, subject_id, date) but uses id as PK — all non-key attributes (status, marked_by) depend on the full record, not a subset')
add_bullet(doc, 'ClassSubject junction table: class_id and subject_id together identify the assignment, teacher_id depends on this combination (not on class_id or subject_id alone)')
doc.add_paragraph('Conclusion: All tables satisfy 2NF. ✓')

doc.add_heading('Third Normal Form (3NF)', level=3)
doc.add_paragraph(
    'A relation is in 3NF if it is in 2NF and no non-key attribute is transitively '
    'dependent on the primary key.'
)
doc.add_paragraph('Analysis:')
add_bullet(doc, 'users table: name, email, password, role all depend directly on id — no transitive dependencies')
add_bullet(doc, 'students table: user_id, roll_number, class_id all depend directly on id. Class details are NOT stored here (stored in separate classes table) — eliminates transitive dependency')
add_bullet(doc, 'attendance table: status and marked_by depend directly on the attendance record id. Student name, class name, etc. are accessed via JOINs, not stored redundantly')
add_bullet(doc, 'class_subjects table: This junction table eliminates the M:N relationship between Class and Subject, storing only foreign key references — no transitive dependencies')
doc.add_paragraph('Conclusion: All tables satisfy 3NF. ✓')

doc.add_heading('Normalization Summary', level=3)
add_table(doc,
    ['Normal Form', 'Requirement', 'Satisfied', 'Evidence'],
    [
        ['1NF', 'Atomic values, unique rows', 'Yes ✓', 'All columns atomic; surrogate PKs; no repeating groups'],
        ['2NF', 'No partial dependencies', 'Yes ✓', 'Single-column PKs eliminate partial dependency possibility'],
        ['3NF', 'No transitive dependencies', 'Yes ✓', 'Related data in separate tables; JOINs used instead of redundant storage'],
    ]
)

# 5.6
doc.add_heading('5.6 Role-Based Access Control (RBAC)', level=2)
doc.add_paragraph(
    'The system implements a comprehensive Role-Based Access Control mechanism using JWT tokens '
    'and middleware-level authorization checks.'
)

doc.add_heading('RBAC Architecture', level=3)
add_code_block(doc, """-- The RBAC system works in layers:
-- 
-- Layer 1: Authentication (JWT Verification)
--   - Every request must include a valid JWT access token
--   - Token contains: { id, email, role }
--   - Middleware: authenticate() verifies token and loads user
--
-- Layer 2: Authorization (Role Check)
--   - Routes specify allowed roles: authorize('admin', 'teacher')
--   - Middleware: authorize(...roles) checks if user.role is in allowed list
--
-- Layer 3: Data Scoping (Query-Level)
--   - Teachers: queries are filtered to their assigned classes/subjects
--   - Students: queries are restricted to their own records
--   - Admins: no additional filtering (full access)""")

doc.add_heading('Permission Matrix', level=3)
add_table(doc,
    ['Operation', 'Admin', 'Teacher', 'Student'],
    [
        ['View Dashboard', '✓ (All data)', '✓ (Assigned classes)', '✓ (Own data)'],
        ['Mark Attendance', '✓', '✓ (Assigned class-subjects only)', '✗'],
        ['View Class Attendance', '✓ (All classes)', '✓ (Assigned classes)', '✗'],
        ['View Own Attendance', '✓', '✓', '✓'],
        ['Manage Users (CRUD)', '✓', '✗', '✗'],
        ['Manage Classes', '✓', '✗', '✗'],
        ['Manage Subjects', '✓', '✗', '✗'],
        ['Assign Subject to Class', '✓', '✗', '✗'],
        ['Assign Student to Class', '✓', '✓', '✗'],
        ['Export Attendance (CSV)', '✓ (All)', '✓ (Assigned)', '✗'],
        ['Update Profile', '✓', '✓', '✓'],
        ['View Students', '✓ (All)', '✓ (In assigned classes)', '✗'],
    ]
)

doc.add_heading('RBAC Implementation in SQL Context', level=3)
add_code_block(doc, """-- Example: Teacher-scoped attendance query
-- The application dynamically builds WHERE clauses based on user role

-- For Admin (no additional filter):
SELECT * FROM attendance WHERE class_id = 1 AND date = '2025-01-15';

-- For Teacher (scoped to assigned classes + subjects):
SELECT * FROM attendance 
WHERE class_id = 1 
  AND date = '2025-01-15'
  AND subject_id IN (
    SELECT subject_id FROM class_subjects 
    WHERE teacher_id = 1 AND class_id = 1
  );

-- For Student (own records only):
SELECT * FROM attendance 
WHERE student_id = (SELECT id FROM students WHERE user_id = 5);""")

doc.add_page_break()


# ═══════════════════════════════════════════════════════════════
# PHASE 6: FRONTEND INTEGRATION
# ═══════════════════════════════════════════════════════════════
doc.add_heading('Phase 6: Frontend Integration', level=1)

# 6.1
doc.add_heading('6.1 Technology Stack', level=2)
add_table(doc,
    ['Technology', 'Version', 'Purpose'],
    [
        ['React.js', '19', 'Frontend UI framework with component-based architecture'],
        ['Vite', '8', 'Build tool & development server with HMR (Hot Module Replacement)'],
        ['Tailwind CSS', '4', 'Utility-first CSS framework for responsive design'],
        ['Redux Toolkit', '2.x', 'State management for authentication and global state'],
        ['React Router', '7', 'Client-side routing with protected routes'],
        ['Axios', '1.x', 'HTTP client for REST API communication'],
        ['Socket.io Client', '4.7', 'Real-time WebSocket communication'],
        ['Recharts', '2.x', 'Data visualization (attendance charts)'],
        ['React Hot Toast', '-', 'Toast notifications for user feedback'],
        ['Node.js', '18+', 'Backend runtime environment'],
        ['Express.js', '4.21', 'Backend web framework'],
        ['Sequelize', '6.37', 'ORM for MySQL database operations'],
        ['MySQL', '8.x', 'Relational database management system'],
        ['bcryptjs', '2.x', 'Password hashing (12 salt rounds)'],
        ['jsonwebtoken', '-', 'JWT token generation and verification'],
        ['json2csv', '-', 'CSV export functionality'],
    ]
)

# 6.2
doc.add_heading('6.2 Architecture Overview', level=2)
add_code_block(doc, """
┌─────────────────────────────────────────────────────────────────┐
│                      CLIENT (React SPA)                         │
│                                                                 │
│  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌───────────────┐  │
│  │  React   │  │  Redux   │  │  Axios   │  │  Socket.io    │  │
│  │Components│──│  Store   │──│ (HTTP)   │  │  Client       │  │
│  │          │  │          │  │          │  │  (WebSocket)  │  │
│  └──────────┘  └──────────┘  └────┬─────┘  └───────┬───────┘  │
│                                    │                │           │
└────────────────────────────────────┼────────────────┼───────────┘
                                     │ REST API        │ Socket.io
                                     │ (JSON)          │ Events
┌────────────────────────────────────┼────────────────┼───────────┐
│                      SERVER (Express.js)                         │
│                                     │                │           │
│  ┌──────────┐  ┌──────────┐  ┌────┴─────┐  ┌──────┴───────┐  │
│  │  Routes  │──│  Auth    │──│Controllers│  │  Socket.io   │  │
│  │          │  │Middleware│  │          │  │  Server      │  │
│  └──────────┘  └──────────┘  └────┬─────┘  └──────────────┘  │
│                                    │                           │
│                             ┌──────┴───────┐                   │
│                             │  Sequelize   │                   │
│                             │    ORM       │                   │
│                             └──────┬───────┘                   │
│                                    │                           │
└────────────────────────────────────┼───────────────────────────┘
                                     │ SQL Queries
┌────────────────────────────────────┼───────────────────────────┐
│                             ┌──────┴───────┐                   │
│                             │   MySQL      │                   │
│                             │  Database    │                   │
│                             └──────────────┘                   │
│                        DATABASE SERVER                          │
└────────────────────────────────────────────────────────────────┘
""")

# 6.3
doc.add_heading('6.3 React Forms & Database Connectivity', level=2)

doc.add_heading('Form → API → Database Flow', level=3)
doc.add_paragraph(
    'The frontend uses controlled React components for forms. Data flows from the form through '
    'Axios HTTP requests to the Express.js API, which uses Sequelize ORM to execute database '
    'operations.'
)

doc.add_heading('Example: Login Form → Authentication', level=3)
add_code_block(doc, """// Frontend (React) - Login Form submission
const handleLogin = async (credentials) => {
    // 1. React form collects email & password
    const { email, password } = credentials;
    
    // 2. Axios sends POST request to backend API
    const response = await axios.post('/api/auth/login', { email, password });
    
    // 3. Backend validates credentials against database
    //    (Sequelize: User.findOne({ where: { email } }))
    //    (bcrypt.compare(password, user.password))
    
    // 4. On success, JWT tokens returned to frontend
    const { accessToken, refreshToken, user } = response.data;
    
    // 5. Redux store saves authentication state
    dispatch(setCredentials({ user, accessToken }));
    
    // 6. Axios interceptor attaches token to all future requests
    //    headers: { Authorization: 'Bearer ' + accessToken }
};""")

doc.add_heading('Example: Attendance Marking Form', level=3)
add_code_block(doc, """// Frontend (React) - Attendance Form
const handleMarkAttendance = async () => {
    // 1. Teacher selects: Class, Subject, Date
    // 2. Student list loaded from API: GET /api/classes/:id
    // 3. Teacher marks each student: present/absent/late
    
    const payload = {
        class_id: selectedClass,
        subject_id: selectedSubject,
        date: selectedDate,
        records: students.map(s => ({
            student_id: s.id,
            status: s.attendanceStatus  // 'present' | 'absent' | 'late'
        }))
    };
    
    // 4. POST request to backend
    await api.post('/api/attendance/mark', payload);
    
    // 5. Backend processes each record:
    //    Sequelize findOrCreate with composite unique key
    //    (student_id + class_id + subject_id + date)
    
    // 6. Socket.io emits real-time update to:
    //    - class room: io.to('class_1').emit('attendance_updated', data)
    //    - individual students: io.to('user_5').emit('attendance_marked', data)
    
    // 7. All connected clients in the class room receive instant update
};""")

# 6.4
doc.add_heading('6.4 Real-Time Updates (Socket.io)', level=2)
doc.add_paragraph(
    'The system uses Socket.io for real-time bidirectional communication between the server '
    'and connected clients. This enables live attendance updates without page refresh.'
)

doc.add_heading('Socket.io Event Flow', level=3)
add_code_block(doc, """// Socket Events in the System:
//
// 1. Connection: Client connects with JWT token for authentication
//    socket.handshake.auth = { token: accessToken }
//
// 2. Room Join: Users join class-specific rooms
//    socket.emit('join_class', classId)  →  server: socket.join('class_1')
//
// 3. Personal Room: Each user auto-joins their personal room
//    server: socket.join('user_' + socket.user.id)
//
// 4. Attendance Events:
//    Server → Client: 'attendance_updated' (when attendance is marked/changed)
//    Server → Student: 'attendance_marked' (personal notification)
//
// 5. Disconnect: Cleanup on socket disconnect""")

# 6.5
doc.add_heading('6.5 API Endpoints Summary', level=2)

doc.add_heading('Authentication Routes (/api/auth)', level=3)
add_table(doc,
    ['Method', 'Endpoint', 'Auth Required', 'Roles', 'Description'],
    [
        ['POST', '/api/auth/register', 'No', 'Public', 'Register new user'],
        ['POST', '/api/auth/login', 'No', 'Public', 'Login and get JWT tokens'],
        ['POST', '/api/auth/refresh', 'No', 'Public', 'Refresh access token'],
        ['POST', '/api/auth/logout', 'Yes', 'All', 'Logout and clear refresh token'],
        ['GET', '/api/auth/me', 'Yes', 'All', 'Get current user profile'],
    ]
)

doc.add_heading('User Routes (/api/users)', level=3)
add_table(doc,
    ['Method', 'Endpoint', 'Auth Required', 'Roles', 'Description'],
    [
        ['GET', '/api/users', 'Yes', 'Admin, Teacher', 'List users (role-scoped)'],
        ['POST', '/api/users', 'Yes', 'Admin', 'Create new user'],
        ['PUT', '/api/users/:id', 'Yes', 'Admin', 'Update user details'],
        ['DELETE', '/api/users/:id', 'Yes', 'Admin', 'Delete user (cascade)'],
        ['PUT', '/api/users/profile', 'Yes', 'All', 'Update own profile'],
    ]
)

doc.add_heading('Class & Subject Routes (/api/classes)', level=3)
add_table(doc,
    ['Method', 'Endpoint', 'Auth Required', 'Roles', 'Description'],
    [
        ['GET', '/api/classes', 'Yes', 'All', 'List classes (role-filtered)'],
        ['GET', '/api/classes/:id', 'Yes', 'All', 'Get class details with students'],
        ['POST', '/api/classes', 'Yes', 'Admin', 'Create new class'],
        ['DELETE', '/api/classes/:id', 'Yes', 'Admin', 'Delete class'],
        ['POST', '/api/classes/assign-student', 'Yes', 'Admin, Teacher', 'Assign student to class'],
        ['GET', '/api/classes/subjects/all', 'Yes', 'All', 'List all subjects'],
        ['POST', '/api/classes/subjects', 'Yes', 'Admin', 'Create new subject'],
        ['DELETE', '/api/classes/subjects/:id', 'Yes', 'Admin', 'Delete subject'],
        ['GET', '/api/classes/:classId/subjects', 'Yes', 'All', 'Get subjects for a class'],
        ['POST', '/api/classes/subjects/assign', 'Yes', 'Admin', 'Assign subject to class'],
        ['GET', '/api/classes/class-subjects/all', 'Yes', 'Admin', 'Get all class-subject mappings'],
        ['DELETE', '/api/classes/class-subjects/:id', 'Yes', 'Admin', 'Remove subject from class'],
    ]
)

doc.add_heading('Attendance Routes (/api/attendance)', level=3)
add_table(doc,
    ['Method', 'Endpoint', 'Auth Required', 'Roles', 'Description'],
    [
        ['POST', '/api/attendance/mark', 'Yes', 'Admin, Teacher', 'Mark bulk attendance'],
        ['GET', '/api/attendance/class/:id', 'Yes', 'Admin, Teacher', 'Get class attendance'],
        ['GET', '/api/attendance/student/:id', 'Yes', 'All', 'Get student attendance & stats'],
        ['GET', '/api/attendance/dashboard', 'Yes', 'All', 'Get dashboard statistics'],
        ['PUT', '/api/attendance/:id', 'Yes', 'Admin, Teacher', 'Update attendance record'],
        ['GET', '/api/attendance/export', 'Yes', 'Admin, Teacher', 'Export attendance as CSV'],
    ]
)

doc.add_page_break()


# ═══════════════════════════════════════════════════════════════
# CONCLUSION
# ═══════════════════════════════════════════════════════════════
doc.add_heading('Conclusion', level=1)
doc.add_paragraph(
    'The Student Attendance Management System demonstrates a comprehensive implementation of '
    'database technologies in a real-world web application. The project covers:'
)
add_bullet(doc, 'Relational Database Design: 7 normalized tables (3NF) with proper entity relationships, foreign keys, and constraints')
add_bullet(doc, 'SQL Operations: Full range of DML/DDL operations including complex JOINs, subqueries, aggregate functions, and views')
add_bullet(doc, 'Advanced Concepts: Stored procedures for reusable logic, triggers for audit logging and data validation, transactions for data consistency, and strategic indexing for performance')
add_bullet(doc, 'Security: Role-based access control (RBAC) with JWT authentication, bcrypt password hashing, and input validation')
add_bullet(doc, 'Modern Architecture: Full-stack implementation with React.js frontend, Express.js REST API, Sequelize ORM, and Socket.io for real-time updates')
add_bullet(doc, 'Scalable Design: Connection pooling, modular MVC architecture, and responsive UI for cross-device accessibility')

doc.add_paragraph()
doc.add_paragraph(
    'The system successfully addresses the problem of manual attendance management by providing '
    'a secure, efficient, and user-friendly digital solution with real-time capabilities.'
)


# ═══════════════════════════════════════════════════════════════
# SAVE
# ═══════════════════════════════════════════════════════════════
output_path = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'Student_Attendance_Management_System_Documentation.docx')
doc.save(output_path)
print(f'Documentation saved to: {output_path}')
print(f'File size: {os.path.getsize(output_path) / 1024:.1f} KB')
