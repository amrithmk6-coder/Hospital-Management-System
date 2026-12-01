package com.hospital.repository;

import com.hospital.dto.DoctorPatientCountDTO;
import com.hospital.entity.Patient;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

import java.time.LocalDate;
import java.util.List;

/** Layer 3: Spring Data JPA repository. */
public interface PatientRepository extends JpaRepository<Patient, Integer> {

    List<Patient> findByAdmissionDateBetween(LocalDate startDate, LocalDate endDate);

    List<Patient> findByAilmentContainingIgnoreCase(String ailment);

    List<Patient> findByAssignedDoctorIgnoreCase(String doctorName);

    @Query("select new com.hospital.dto.DoctorPatientCountDTO(p.assignedDoctor, count(p)) "
         + "from Patient p group by p.assignedDoctor order by count(p) desc")
    List<DoctorPatientCountDTO> countPatientsByDoctor();
}
