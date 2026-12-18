package com.restaurant.service;

import com.restaurant.dto.CustomerDTO;
import com.restaurant.entity.Customer;
import com.restaurant.exception.BusinessRuleException;
import com.restaurant.exception.ResourceNotFoundException;
import com.restaurant.repository.CustomerRepository;
import com.restaurant.repository.ReservationRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;

@Service
public class CustomerService {

    private final CustomerRepository customerRepository;
    private final ReservationRepository reservationRepository;

    public CustomerService(CustomerRepository customerRepository, ReservationRepository reservationRepository) {
        this.customerRepository = customerRepository;
        this.reservationRepository = reservationRepository;
    }

    @Transactional(readOnly = true)
    public List<CustomerDTO> findAll() {
        return customerRepository.findAll()
                .stream()
                .map(CustomerDTO::from)
                .toList();
    }

    @Transactional(readOnly = true)
    public CustomerDTO findById(Integer customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));
        return CustomerDTO.from(customer);
    }

    @Transactional
    public CustomerDTO create(CustomerDTO request) {
        Customer customer = new Customer();
        applyRequest(customer, request);
        customerRepository.save(customer);
        return CustomerDTO.from(customer);
    }

    @Transactional
    public CustomerDTO update(Integer customerId, CustomerDTO request) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));
        applyRequest(customer, request);
        customerRepository.save(customer);
        return CustomerDTO.from(customer);
    }

    private void applyRequest(Customer customer, CustomerDTO request) {
        if (request.getCustomerName() == null || request.getCustomerName().isBlank()) {
            throw new BusinessRuleException("Customer name is required");
        }
        customer.setCustomerName(request.getCustomerName().trim());

        if (request.getPhone() == null || request.getPhone().isBlank()) {
            throw new BusinessRuleException("Phone number is required");
        }
        customer.setPhone(request.getPhone().trim());

        customer.setEmail(request.getEmail());
        customer.setNotes(request.getNotes());
    }

    @Transactional
    public void delete(Integer customerId) {
        Customer customer = customerRepository.findById(customerId)
                .orElseThrow(() -> new ResourceNotFoundException("Customer not found with id: " + customerId));
        if (reservationRepository.existsByCustomerIdAndStatusNot(customerId, "CANCELLED")) {
            throw new BusinessRuleException("Cannot delete customer " + customer.getCustomerName()
                    + ": they have active reservations. Deactivate the customer instead, or cancel their reservations first.");
        }
        customerRepository.delete(customer);
    }
}