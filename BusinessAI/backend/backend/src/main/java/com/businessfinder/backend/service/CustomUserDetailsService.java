package com.businessfinder.backend.service;

import com.businessfinder.backend.entity.User;
import com.businessfinder.backend.repository.UserRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.security.core.userdetails.*;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    @Autowired
    private UserRepository userRepository;

    @Override
    public UserDetails loadUserByUsername(String email)
            throws UsernameNotFoundException {

        String normEmail = email != null ? email.trim().toLowerCase() : "";

        User user = userRepository.findByEmail(normEmail)
                .orElseThrow(() ->
                        new UsernameNotFoundException("User not found: " + normEmail));

        boolean isSuspended = "Suspended".equalsIgnoreCase(user.getStatus()) || "Inactive".equalsIgnoreCase(user.getStatus());

        return org.springframework.security.core.userdetails.User
                .withUsername(user.getEmail())
                .password(user.getPassword())
                .disabled(isSuspended)
                .accountLocked(isSuspended)
                .roles(user.getRole() != null ? user.getRole() : "USER")
                .build();
    }
}