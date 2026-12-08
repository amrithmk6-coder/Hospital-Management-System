# Hospital Management System

Full-stack mini project: **Bootstrap 5 + Vanilla JS (fetch)** frontend served by a **Spring Boot 3 REST API** with **Spring Data JPA + MySQL**.

Layers: REST Controller -> Service -> JpaRepository -> MySQL `Patients` table.

## Prerequisites
- JDK 17+
- Maven 3.8+
- MySQL 8+ running locally

## Run
1. (Optional) Run `database/schema.sql` in MySQL. If you skip it, the app creates `hospital_db` and the `Patients` table automatically (`ddl-auto=update`).
2. Set credentials if yours differ from `root` / `root`:
   - Linux/macOS: `export DB_USER=root DB_PASSWORD=yourpassword`
   - Windows (PowerShell): `$env:DB_USER="root"; $env:DB_PASSWORD="yourpassword"`
3. Start: `mvn spring-boot:run`
4. Open **http://localhost:8080**

## Project structure
```
src/main/java/com/hospital
  controller/PatientController      REST endpoints
  service/PatientService(+Impl)     validations + doctor-wise count
  repository/PatientRepository      JPA + custom queries
  entity/Patient                    @Entity -> Patients table
  dto/PatientDTO, DoctorPatientCountDTO
  exception/                        JSON error handling (400/404/500)
src/main/resources
  application.properties            env-backed DB config
  static/index.html, css/style.css, js/app.js
database/schema.sql                 MySQL schema + sample data
screenshots/                        put execution screenshots here
```

## API documentation (base: `/api/v1/patients`)
| Operation | Method | Path | Input | Output | Status |
|---|---|---|---|---|---|
| Add | POST | `/api/v1/patients` | Body: PatientDTO | PatientDTO | 201 |
| Display all | GET | `/api/v1/patients` | - | List<PatientDTO> | 200 |
| Get by id | GET | `/api/v1/patients/{patientId}` | path id | PatientDTO | 200 / 404 |
| Update | PUT | `/api/v1/patients/{patientId}` | id + Body | PatientDTO | 200 / 400 / 404 |
| Delete | DELETE | `/api/v1/patients/{patientId}` | path id | - | 204 / 404 |
| Report: dates | GET | `/api/v1/patients/reports/admissions?start=yyyy-MM-dd&end=yyyy-MM-dd` | start, end | List | 200 / 400 |
| Report: ailment | GET | `/api/v1/patients/reports/ailment?ailment=fever` | ailment | List | 200 / 400 |
| Report: doctor | GET | `/api/v1/patients/reports/doctor?doctor=Dr. Anita Rao` | doctor | List | 200 / 400 |
| Summary: per doctor | GET | `/api/v1/patients/reports/doctor-summary` | - | [{doctor,count}] | 200 |

Sample POST body:
```json
{ "patientName": "Ravi Kumar", "age": 45, "gender": "Male",
  "admissionDate": "2026-11-20", "ailment": "Type 2 Diabetes", "assignedDoctor": "Dr. Anita Rao" }
```

## Validation rules
- Name, gender, ailment, assigned doctor: required (non-blank)
- Age: 0 to 120
- Gender: Male / Female / Other
- Admission date: required, not in the future
- Errors return JSON: `{ "status": 400, "message": "...", "fieldErrors": {...} }`

## Git
```
git init
git add .
git commit -m "Hospital Management System: Spring Boot REST API + Bootstrap UI"
```

Cloud link: https://hospital-management-system-production-amrithmk.up.railway.app/

## Theme
Dual colour: Deep Navy `#12355b` + Teal `#0fb5a6`.


cloud link : hospital-management-system-production-amrithmk.up.railway.app

<img width="960" height="531" alt="Image1" src="https://github.com/user-attachments/assets/70e0b7f7-a928-4186-a23e-459797a792b3" />

<img width="960" height="499" alt="Image2" src="https://github.com/user-attachments/assets/bece8e03-452e-4a0f-ba45-73809d71fb00" />

<img width="960" height="531" alt="Image3" src="https://github.com/user-attachments/assets/08fd43ce-c6b3-4cd7-bbdd-1f042f97e8a3" />

<img width="960" height="531" alt="Image4" src="https://github.com/user-attachments/assets/ac94d8c7-ab3d-4d20-af86-c1bc78110858" />


