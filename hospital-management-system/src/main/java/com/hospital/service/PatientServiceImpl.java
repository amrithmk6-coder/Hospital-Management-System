package com.hospital.service;

import com.hospital.dto.DoctorPatientCountDTO;
import com.hospital.dto.PatientDTO;
import com.hospital.entity.Patient;
import com.hospital.exception.ResourceNotFoundException;
import com.hospital.repository.PatientRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.util.List;

@Service
@Transactional
public class PatientServiceImpl implements PatientService {

    private final PatientRepository repository;

    public PatientServiceImpl(PatientRepository repository) {
        this.repository = repository;
    }

    @Override
    public PatientDTO addPatient(PatientDTO dto) {
        validate(dto);
        Patient patient = new Patient();
        copyToEntity(dto, patient);
        return toDTO(repository.save(patient));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> getAllPatients() {
        return repository.findAll().stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public PatientDTO getPatientById(Integer patientId) {
        return toDTO(find(patientId));
    }

    @Override
    public PatientDTO updatePatient(Integer patientId, PatientDTO dto) {
        validate(dto);
        Patient patient = find(patientId);
        copyToEntity(dto, patient);
        return toDTO(repository.save(patient));
    }

    @Override
    public void deletePatient(Integer patientId) {
        repository.delete(find(patientId));
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> reportByAdmissionDates(LocalDate start, LocalDate end) {
        if (start == null || end == null) {
            throw new IllegalArgumentException("Both start and end dates are required");
        }
        if (start.isAfter(end)) {
            throw new IllegalArgumentException("Start date must not be after end date");
        }
        return repository.findByAdmissionDateBetween(start, end).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> reportByAilment(String ailment) {
        if (ailment == null || ailment.isBlank()) {
            throw new IllegalArgumentException("Ailment keyword must not be empty");
        }
        return repository.findByAilmentContainingIgnoreCase(ailment.trim()).stream().map(this::toDTO).toList();
    }

    @Override
    @Transactional(readOnly = true)
    public List<PatientDTO> reportByDoctor(String doctor) {
        if (doctor == null || doctor.isBlank()) {
            throw new IllegalArgumentException("Doctor name must not be empty");
        }
        return repository.findByAssignedDoctorIgnoreCase(doctor.trim()).stream().map(this::toDTO).toList();
    }

    /** Calculation: patient count grouped by assigned doctor. */
    @Override
    @Transactional(readOnly = true)
    public List<DoctorPatientCountDTO> patientCountByDoctor() {
        return repository.countPatientsByDoctor();
    }

    // ---------- helpers ----------

    private Patient find(Integer id) {
        return repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Patient not found with id " + id));
    }

    /** Business rules: 0 <= age <= 120, non-empty ailment and assigned doctor. */
    private void validate(PatientDTO dto) {
        if (dto.getAge() == null || dto.getAge() < 0 || dto.getAge() > 120) {
            throw new IllegalArgumentException("Age must be between 0 and 120");
        }
        if (dto.getAilment() == null || dto.getAilment().isBlank()) {
            throw new IllegalArgumentException("Ailment must not be empty");
        }
        if (dto.getAssignedDoctor() == null || dto.getAssignedDoctor().isBlank()) {
            throw new IllegalArgumentException("Assigned doctor must not be empty");
        }
    }

    private void copyToEntity(PatientDTO dto, Patient p) {
        p.setPatientName(dto.getPatientName().trim());
        p.setAge(dto.getAge());
        String g = dto.getGender().trim();
        p.setGender(g.substring(0, 1).toUpperCase() + g.substring(1).toLowerCase());
        p.setAdmissionDate(dto.getAdmissionDate());
        p.setAilment(dto.getAilment().trim());
        p.setAssignedDoctor(dto.getAssignedDoctor().trim());
    }

    private PatientDTO toDTO(Patient p) {
        PatientDTO d = new PatientDTO();
        d.setPatientId(p.getPatientId());
        d.setPatientName(p.getPatientName());
        d.setAge(p.getAge());
        d.setGender(p.getGender());
        d.setAdmissionDate(p.getAdmissionDate());
        d.setAilment(p.getAilment());
        d.setAssignedDoctor(p.getAssignedDoctor());
        return d;
    }
}
