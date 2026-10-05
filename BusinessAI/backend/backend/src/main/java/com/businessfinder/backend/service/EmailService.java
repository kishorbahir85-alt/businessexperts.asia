package com.businessfinder.backend.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    @Autowired
    private JavaMailSender mailSender;

    @Value("${spring.mail.username:hello@businessai.com}")
    private String fromEmail;

    public void sendVerificationEmail(String to, String token) {
        String verificationUrl = "http://localhost:5173/verify-email?token=" + token;
        
        String subject = "Verify your BusinessAI account";
        String htmlBody = "<h2>Welcome to BusinessAI!</h2>"
                + "<p>Please click the link below to verify your account:</p>"
                + "<a href=\"" + verificationUrl + "\">Verify Account</a>"
                + "<p>If you didn't request this, you can safely ignore this email.</p>";

        sendHtmlEmail(to, subject, htmlBody);
    }

    public void sendPasswordResetEmail(String to, String token) {
        String resetUrl = "http://localhost:5173/reset-password?token=" + token;
        
        String subject = "Reset your BusinessAI password";
        String htmlBody = "<h2>Password Reset Request</h2>"
                + "<p>We received a request to reset your password. Click the link below to set a new password:</p>"
                + "<a href=\"" + resetUrl + "\">Reset Password</a>"
                + "<p>If you didn't request this, you can safely ignore this email.</p>";

        sendHtmlEmail(to, subject, htmlBody);
    }

    private void sendHtmlEmail(String to, String subject, String htmlBody) {
        try {
            MimeMessage message = mailSender.createMimeMessage();
            MimeMessageHelper helper = new MimeMessageHelper(message, true, "UTF-8");
            
            helper.setFrom(fromEmail);
            helper.setTo(to);
            helper.setSubject(subject);
            helper.setText(htmlBody, true); // true indicates HTML
            
            mailSender.send(message);
            log.info("Sent email to {} with subject: {}", to, subject);
        } catch (MessagingException e) {
            log.error("Failed to send email to {}", to, e);
            // In a real app we might throw a custom exception, but for now we log it.
        } catch (Exception e) {
            // If Mailtrap/SMTP isn't configured, we print it to console for testing.
            log.warn("Email sending failed, but logging for dev purposes.");
            log.info("--- MOCK EMAIL ---");
            log.info("To: {}", to);
            log.info("Subject: {}", subject);
            log.info("Body: {}", htmlBody);
            log.info("------------------");
        }
    }
}
