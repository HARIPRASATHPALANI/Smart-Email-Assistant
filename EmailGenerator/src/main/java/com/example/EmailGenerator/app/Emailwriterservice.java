package com.example.EmailGenerator.app;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;

import java.util.Map;

@Service
public class Emailwriterservice {
    private final WebClient webclient;
    @Value("${gemini.api.url}")
    private String geminiapiurl;
    @Value("${gemini.api.key}")
    private String geminiapikey;

    public Emailwriterservice(WebClient.Builder builder) {
        this.webclient = builder.build();
    }
//    public Emailwriterservice(WebClient.Builder webclientbuilder)
//    {
//        this.webclient = webclientbuilder.build();
//    }

    //Built the prompt
    public String generatereply(EmailRequest emailrequest)
    {
        String prompt = buildprompt(emailrequest);

        //craft the request
        Map<String, Object> requestbody = Map.of("contents", new Object[]{
                Map.of("parts", new Object[]{
                        Map.of("text", prompt)
                })

        });

        //do request and get response
   String response =webclient.post()
           .uri(geminiapiurl + geminiapikey)
           .header("Content-Type","application/json")
           .bodyValue(requestbody)
           .retrieve()
           .bodyToMono(String.class)
           .block();
        System.out.println(response);

            // extract return response
        return  extractResponseContent(response);
    }

    private String extractResponseContent(String response) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode root = mapper.readTree(response);

            if (root.has("error")) {
                return root.get("error").toPrettyString();
            }

            JsonNode candidates = root.path("candidates");

            if (!candidates.isArray() || candidates.size() == 0) {
                return "No candidates found.\n" + response;
            }

            return candidates.get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asText();

        } catch (Exception e) {
            e.printStackTrace();
            return e.getMessage();
        }
    }


//    private String buildprompt(EmailRequest emailrequest){
//
//        StringBuilder prompt =new StringBuilder();
//        prompt.append("Generate a professional email reply for the following email content");
//        if(emailrequest.getTone() != null  && !emailrequest.getTone().isEmpty() ) {
//            prompt.append("use a ")
//                    .append(emailrequest.getTone())
//                    .append("tone");
//        }
//        prompt.append("\noriginal email:\n")
//                .append(emailrequest.getEmailcontent());
//        return prompt.toString();
//    }
private String buildprompt(EmailRequest emailrequest) {

    String tone = emailrequest.getTone();

    StringBuilder prompt = new StringBuilder();

    prompt.append("""
You are an expert email assistant.

Generate ONLY the email reply.

Rules:
- Do not generate placeholders like [Your Name], [Sender Name], Subject etc.
- Do not explain anything.
- Do not use markdown.
- Reply naturally as a human.
- Keep it concise.
- Reply only to the given email.
""");

    if ("professional".equalsIgnoreCase(tone)) {

        prompt.append("""

Tone:
- Professional
- Formal
- Respectful
- Business language
- Clear and polite
""");
    } else if ("friendly".equalsIgnoreCase(tone)) {
        prompt.append("""
Tone:
- Friendly
- Warm
- Casual like talking to a friend
- Natural English
- Don't sound like AI
""");
    } else if ("casual".equalsIgnoreCase(tone)) {
        prompt.append("""
Tone:
- Casual
- Simple English
- Short sentences
- Relaxed conversation
""");
    }
    prompt.append("\nOriginal Email:\n");
    prompt.append(emailrequest.getEmailcontent());
    return prompt.toString();
}
}
