package com.cinebook.exception;
import java.util.Map;
import org.springframework.dao.DataAccessException;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestControllerAdvice
public class GlobalExceptionHandler {
  @ExceptionHandler(ApiException.class) public ResponseEntity<?> api(ApiException e){ return ResponseEntity.status(e.status).body(Map.of("message",e.getMessage())); }
  @ExceptionHandler(DataAccessException.class) public ResponseEntity<?> data(){ return ResponseEntity.status(409).body(Map.of("message","Those seats were just taken. Pick others.")); }
}
