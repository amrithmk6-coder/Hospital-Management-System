package com.hospital.dto;

/** Summary row: number of patients per assigned doctor. */
public record DoctorPatientCountDTO(String doctor, long count) {}
