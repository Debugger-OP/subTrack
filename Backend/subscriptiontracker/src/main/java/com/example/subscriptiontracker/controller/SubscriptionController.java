package com.example.subscriptiontracker.controller;
import org.springframework.web.bind.annotation.CrossOrigin;



import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.*;

import com.example.subscriptiontracker.model.Subscription;
import com.example.subscriptiontracker.service.SubscriptionService;


@CrossOrigin(origins = "*")
@RestController
@RequestMapping("/subscriptions")

public class SubscriptionController {

    @Autowired
    private SubscriptionService service;

    // POST (Create)
    @PostMapping
    public Subscription add(@RequestBody Subscription sub) {
        return service.addSubscription(sub);
    }

    // GET (Read)
    @GetMapping
    public List<Subscription> getAll() {
        return service.getAllSubscriptions();
    }
    
    @PutMapping("/{id}")
    public Subscription update(@PathVariable String id, 
                               @RequestBody Subscription sub) {
        return service.updateSubscription(id, sub);
    }
    
    @DeleteMapping("/{id}")
    public String delete(@PathVariable String id) {
        service.deleteSubscription(id);
        return "Deleted successfully";
    }
}

