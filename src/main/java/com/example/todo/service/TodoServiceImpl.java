package com.example.todo.service;

import com.example.todo.exception.ResourceNotFoundException;
import com.example.todo.model.Todo;
import com.example.todo.repository.TodoRepository;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@Service
@Transactional
public class TodoServiceImpl implements TodoService {

    private final TodoRepository todoRepository;

    @Autowired
    public TodoServiceImpl(TodoRepository todoRepository) {
        this.todoRepository = todoRepository;
    }

    @Override
    public List<Todo> getAllTodos(Boolean completed) {
        if (completed != null) {
            return todoRepository.findAllByCompletedOrderByCreatedAtDesc(completed);
        }
        return todoRepository.findAllByOrderByCreatedAtDesc();
    }

    @Override
    public Todo getTodoById(Long id) {
        return todoRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Task not found with id: " + id));
    }

    @Override
    public Todo createTodo(Todo todo) {
        // Guarantee task is active/not completed by default on creation
        todo.setCompleted(false);
        return todoRepository.save(todo);
    }

    @Override
    public Todo updateTodo(Long id, Todo todoDetails) {
        Todo todo = getTodoById(id);
        todo.setTitle(todoDetails.getTitle());
        todo.setDescription(todoDetails.getDescription());
        todo.setCompleted(todoDetails.isCompleted());
        todo.setDueDate(todoDetails.getDueDate());
        return todoRepository.save(todo);
    }

    @Override
    public void deleteTodo(Long id) {
        Todo todo = getTodoById(id);
        todoRepository.delete(todo);
    }

    @Override
    public Todo toggleTodoCompleted(Long id) {
        Todo todo = getTodoById(id);
        todo.setCompleted(!todo.isCompleted());
        return todoRepository.save(todo);
    }

    @Override
    public Map<String, Object> getDashboardStats() {
        long totalTasks = todoRepository.count();
        long completedTasks = todoRepository.countByCompleted(true);
        long pendingTasks = totalTasks - completedTasks;
        
        double completionRate = 0.0;
        if (totalTasks > 0) {
            // Calculates percentage to one decimal place, e.g. 66.7%
            completionRate = Math.round(((double) completedTasks / totalTasks) * 100.0 * 10.0) / 10.0;
        }

        Map<String, Object> stats = new HashMap<>();
        stats.put("total", totalTasks);
        stats.put("completed", completedTasks);
        stats.put("pending", pendingTasks);
        stats.put("completionRate", completionRate);
        return stats;
    }
}
