create unique index if not exists immunizations_employee_vaccine_dose_idx
  on immunizations (employee_id, lower(vaccine_type), dose);
