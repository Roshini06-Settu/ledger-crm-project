package com.crm.dto;

import com.crm.entity.LeadStatus;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import lombok.Data;

import java.math.BigDecimal;

@Data
public class LeadDTO {
    private Long id;

    @NotBlank(message = "Title is required")
    private String title;

    @NotNull(message = "Contact id is required")
    private Long contactId;

    private String contactName;
    private String source;
    private BigDecimal estimatedValue;
    private LeadStatus status;
    private String ownerName;
}
