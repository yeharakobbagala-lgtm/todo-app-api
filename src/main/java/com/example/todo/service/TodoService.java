package com.example.todo.service;

import com.example.todo.model.Todo;
import java.util.List;
import java.util.Map;

public interface TodoService {
    
    // Get all tasks (can optionally filter by completed status)
    List<Todo> getAllTodos(Boolean completed);
    
    // Get a specific task by its ID
    Todo getTodoById(Long id);
    
    // Create a new task
    Todo createTodo(Todo todo);
    
    // Update an existing task
    Todo updateTodo(Long id, Todo todoDetails);
    
    // Delete a task
    void deleteTodo(Long id);
    
    // Toggle the completed status of a task
    Todo toggleTodoCompleted(Long id);
    
    // Retrieve overall completion stats (total, completed, pending, completion rate)
    Map<String, Object> getDashboardStats();
}
