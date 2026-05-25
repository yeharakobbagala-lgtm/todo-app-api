package com.example.todo.repository;

import com.example.todo.model.Todo;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface TodoRepository extends JpaRepository<Todo, Long> {
    
    // Retrieve all tasks, sorted with the newest first
    List<Todo> findAllByOrderByCreatedAtDesc();
    
    // Retrieve tasks filtered by completion status, sorted with the newest first
    List<Todo> findAllByCompletedOrderByCreatedAtDesc(boolean completed);
    
    // Count tasks matching a specific completion status (for the stats dashboard)
    long countByCompleted(boolean completed);
}
