package com.crm.service;

import com.crm.dto.LeadDTO;
import com.crm.entity.Contact;
import com.crm.entity.Lead;
import com.crm.entity.User;
import com.crm.exception.ResourceNotFoundException;
import com.crm.repository.ContactRepository;
import com.crm.repository.LeadRepository;
import com.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class LeadService {

    private final LeadRepository leadRepository;
    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public List<LeadDTO> getAllLeads() {
        return leadRepository.findAll().stream().map(this::toDTO).toList();
    }

    public LeadDTO getLeadById(Long id) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found with id: " + id));
        return toDTO(lead);
    }

    public LeadDTO createLead(LeadDTO dto) {
        Lead lead = new Lead();
        applyDtoToEntity(dto, lead);
        lead.setOwner(getCurrentUser());
        return toDTO(leadRepository.save(lead));
    }

    public LeadDTO updateLead(Long id, LeadDTO dto) {
        Lead lead = leadRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Lead not found with id: " + id));
        applyDtoToEntity(dto, lead);
        return toDTO(leadRepository.save(lead));
    }

    public void deleteLead(Long id) {
        if (!leadRepository.existsById(id)) {
            throw new ResourceNotFoundException("Lead not found with id: " + id);
        }
        leadRepository.deleteById(id);
    }

    private void applyDtoToEntity(LeadDTO dto, Lead lead) {
        Contact contact = contactRepository.findById(dto.getContactId())
                .orElseThrow(() -> new ResourceNotFoundException("Contact not found with id: " + dto.getContactId()));

        lead.setTitle(dto.getTitle());
        lead.setContact(contact);
        lead.setSource(dto.getSource());
        lead.setEstimatedValue(dto.getEstimatedValue());
        if (dto.getStatus() != null) {
            lead.setStatus(dto.getStatus());
        }
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));
    }

    private LeadDTO toDTO(Lead lead) {
        LeadDTO dto = new LeadDTO();
        dto.setId(lead.getId());
        dto.setTitle(lead.getTitle());
        dto.setContactId(lead.getContact() != null ? lead.getContact().getId() : null);
        dto.setContactName(lead.getContact() != null ? lead.getContact().getName() : null);
        dto.setSource(lead.getSource());
        dto.setEstimatedValue(lead.getEstimatedValue());
        dto.setStatus(lead.getStatus());
        dto.setOwnerName(lead.getOwner() != null ? lead.getOwner().getFullName() : null);
        return dto;
    }
}
