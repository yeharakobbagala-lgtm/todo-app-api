package com.example.todo;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.event.ApplicationReadyEvent;
import org.springframework.context.event.EventListener;

@SpringBootApplication
public class TodoApplication {

	public static void main(String[] args) {
		SpringApplication.run(TodoApplication.class, args);
	}

	// This method runs automatically the split-second the server is fully started and ready!
	@EventListener(ApplicationReadyEvent.class)
	public void onApplicationReady() {
		System.out.println("\n==========================================================================");
		System.out.println("   🚀 INFINITYTASK ENGINE STARTED SUCCESSFULLY!");
		System.out.println("==========================================================================");
		System.out.println("   Open your web browser (Chrome, Edge, Firefox) and type:");
		System.out.println("   👉 http://localhost:8080");
		System.out.println("==========================================================================\n");
	}
}
