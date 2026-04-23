package com.example.subscriptiontracker.service;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.stereotype.Service;

import com.example.subscriptiontracker.model.Subscription;
import com.example.subscriptiontracker.repository.SubscriptionRepository;

@Service
public class SubscriptionService {

    @Autowired
    private SubscriptionRepository repo;

    // CREATE
    public Subscription addSubscription(Subscription sub) {
        return repo.save(sub);
    }

    // READ
    public List<Subscription> getAllSubscriptions() {
        return repo.findAll();
    }
    
    public Subscription updateSubscription(String id, Subscription sub) {
        sub.setId(id);
        return repo.save(sub);
    }
    
    public void deleteSubscription(String id) {
        repo.deleteById(id);
    }
}