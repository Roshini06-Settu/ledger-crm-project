package com.crm.service;

import com.crm.dto.ContactDTO;
import com.crm.entity.Contact;
import com.crm.entity.User;
import com.crm.exception.ResourceNotFoundException;
import com.crm.repository.ContactRepository;
import com.crm.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
@RequiredArgsConstructor
public class ContactService {

    private final ContactRepository contactRepository;
    private final UserRepository userRepository;

    public List<ContactDTO> getAllContacts() {
        return contactRepository.findAll().stream().map(this::toDTO).toList();
    }

    public ContactDTO getContactById(Long id) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact not found with id: " + id));
        return toDTO(contact);
    }

    public List<ContactDTO> search(String query) {
        return contactRepository
                .findByNameContainingIgnoreCaseOrCompanyContainingIgnoreCase(query, query)
                .stream().map(this::toDTO).toList();
    }

    public ContactDTO createContact(ContactDTO dto) {
        Contact contact = new Contact();
        applyDtoToEntity(dto, contact);
        contact.setOwner(getCurrentUser());
        return toDTO(contactRepository.save(contact));
    }

    public ContactDTO updateContact(Long id, ContactDTO dto) {
        Contact contact = contactRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Contact not found with id: " + id));
        applyDtoToEntity(dto, contact);
        return toDTO(contactRepository.save(contact));
    }

    public void deleteContact(Long id) {
        if (!contactRepository.existsById(id)) {
            throw new ResourceNotFoundException("Contact not found with id: " + id);
        }
        contactRepository.deleteById(id);
    }

    private void applyDtoToEntity(ContactDTO dto, Contact contact) {
        contact.setName(dto.getName());
        contact.setEmail(dto.getEmail());
        contact.setPhone(dto.getPhone());
        contact.setCompany(dto.getCompany());
        contact.setJobTitle(dto.getJobTitle());
        contact.setNotes(dto.getNotes());
    }

    private User getCurrentUser() {
        String email = SecurityContextHolder.getContext().getAuthentication().getName();
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new ResourceNotFoundException("Authenticated user not found"));
    }

    private ContactDTO toDTO(Contact contact) {
        ContactDTO dto = new ContactDTO();
        dto.setId(contact.getId());
        dto.setName(contact.getName());
        dto.setEmail(contact.getEmail());
        dto.setPhone(contact.getPhone());
        dto.setCompany(contact.getCompany());
        dto.setJobTitle(contact.getJobTitle());
        dto.setNotes(contact.getNotes());
        dto.setOwnerName(contact.getOwner() != null ? contact.getOwner().getFullName() : null);
        return dto;
    }
}
