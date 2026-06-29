package com.example.EmailGenerator.app;
import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("api/email")
@AllArgsConstructor
@CrossOrigin(origins = "*")
public class EmailwriterController {
    private final Emailwriterservice emailwriterservice;
    @PostMapping("generate")
    public ResponseEntity<String> generateEmai(@RequestBody EmailRequest emailrequest )
    {
        String response = emailwriterservice.generatereply(emailrequest);
        return ResponseEntity.ok(response );
    }
}
