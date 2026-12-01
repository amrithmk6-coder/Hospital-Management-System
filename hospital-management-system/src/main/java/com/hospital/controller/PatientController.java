package com.hospital.controller;

import com.hospital.dto.DoctorPatientCountDTO;
import com.hospital.dto.PatientDTO;
import com.hospital.service.PatientService;
import jakarta.validation.Valid;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;

/** Layer 1: REST presentation layer. */
@RestController
@RequestMapping("/api/v1/patients")
public class PatientController {

    private final PatientService service;

    public PatientController(PatientService service) {
        this.service = service;
    }

    // ---- CRUD ----

    @PostMapping
    public ResponseEntity<PatientDTO> add(@Valid @RequestBody PatientDTO dto) {
        return ResponseEntity.status(HttpStatus.CREATED).body(service.addPatient(dto));
    }

    @GetMapping
    public ResponseEntity<List<PatientDTO>> display() {
        return ResponseEntity.ok(service.getAllPatients());
    }

    @GetMapping("/{patientId}")
    public ResponseEntity<PatientDTO> getById(@PathVariable Integer patientId) {
        return ResponseEntity.ok(service.getPatientById(patientId));
    }

    @PutMapping("/{patientId}")
    public ResponseEntity<PatientDTO> update(@PathVariable Integer patientId,
                                             @Valid @RequestBody PatientDTO dto) {
        return ResponseEntity.ok(service.updatePatient(patientId, dto));
    }

    @DeleteMapping("/{patientId}")
    public ResponseEntity<Void> delete(@PathVariable Integer patientId) {
        service.deletePatient(patientId);
        return ResponseEntity.noContent().build();
    }

    // ---- Reports ----

    @GetMapping("/reports/admissions")
    public ResponseEntity<List<PatientDTO>> admissions(
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate start,
            @RequestParam @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate end) {
        return ResponseEntity.ok(service.reportByAdmissionDates(start, end));
    }

    @GetMapping("/reports/ailment")
    public ResponseEntity<List<PatientDTO>> ailment(@RequestParam String ailment) {
        return ResponseEntity.ok(service.reportByAilment(ailment));
    }

    @GetMapping("/reports/doctor")
    public ResponseEntity<List<PatientDTO>> doctor(@RequestParam String doctor) {
        return ResponseEntity.ok(service.reportByDoctor(doctor));
    }

    /** Extra summary: patient count grouped by doctor. */
    @GetMapping("/reports/doctor-summary")
    public ResponseEntity<List<DoctorPatientCountDTO>> doctorSummary() {
        return ResponseEntity.ok(service.patientCountByDoctor());
    }
}
