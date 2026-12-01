package com.hospital.service;

import com.hospital.dto.DoctorPatientCountDTO;
import com.hospital.dto.PatientDTO;

import java.time.LocalDate;
import java.util.List;

/** Layer 2: business logic contract for patient flow and doctor assignments. */
public interface PatientService {
    PatientDTO addPatient(PatientDTO dto);
    List<PatientDTO> getAllPatients();
    PatientDTO getPatientById(Integer patientId);
    PatientDTO updatePatient(Integer patientId, PatientDTO dto);
    void deletePatient(Integer patientId);

    List<PatientDTO> reportByAdmissionDates(LocalDate start, LocalDate end);
    List<PatientDTO> reportByAilment(String ailment);
    List<PatientDTO> reportByDoctor(String doctor);
    List<DoctorPatientCountDTO> patientCountByDoctor();
}
