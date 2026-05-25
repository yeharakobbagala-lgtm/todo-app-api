package com.example.todo.controller;

import com.example.todo.model.Todo;
import com.example.todo.service.TodoService;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import javax.validation.Valid;
import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/todos")
@CrossOrigin(origins = "*") // Enable Cross-Origin Resource Sharing for modern decoupled frontends
public class TodoRestController {

    private final TodoService todoService;

    @Autowired
    public TodoRestController(TodoService todoService) {
        this.todoService = todoService;
    }

    // Retrieve all tasks (optionally filtered by completion status)
    @GetMapping
    public ResponseEntity<List<Todo>> getAllTodos(@RequestParam(value = "completed", required = false) Boolean completed) {
        List<Todo> todos = todoService.getAllTodos(completed);
        return ResponseEntity.ok(todos);
    }

    // Retrieve a single task by ID
    @GetMapping("/{id}")
    public ResponseEntity<Todo> getTodoById(@PathVariable Long id) {
        Todo todo = todoService.getTodoById(id);
        return ResponseEntity.ok(todo);
    }

    // Add a new task (validates input parameters)
    @PostMapping
    public ResponseEntity<Todo> createTodo(@Valid @RequestBody Todo todo) {
        Todo createdTodo = todoService.createTodo(todo);
        return new ResponseEntity<>(createdTodo, HttpStatus.CREATED);
    }

    // Edit an existing task's properties
    @PutMapping("/{id}")
    public ResponseEntity<Todo> updateTodo(@PathVariable Long id, @Valid @RequestBody Todo todoDetails) {
        Todo updatedTodo = todoService.updateTodo(id, todoDetails);
        return ResponseEntity.ok(updatedTodo);
    }

    // Delete a task
    @DeleteMapping("/{id}")
    public ResponseEntity<Map<String, String>> deleteTodo(@PathVariable Long id) {
        todoService.deleteTodo(id);
        Map<String, String> response = new HashMap<>();
        response.put("message", "Task deleted successfully");
        response.put("id", id.toString());
        return ResponseEntity.ok(response);
    }

    // Toggle a task's completed status with a simple PATCH request
    @PatchMapping("/{id}/toggle")
    public ResponseEntity<Todo> toggleTodoCompleted(@PathVariable Long id) {
        Todo toggledTodo = todoService.toggleTodoCompleted(id);
        return ResponseEntity.ok(toggledTodo);
    }

    // Retrieve real-time dashboard statistics
    @GetMapping("/stats")
    public ResponseEntity<Map<String, Object>> getTodoStats() {
        Map<String, Object> stats = todoService.getDashboardStats();
        return ResponseEntity.ok(stats);
    }
}
