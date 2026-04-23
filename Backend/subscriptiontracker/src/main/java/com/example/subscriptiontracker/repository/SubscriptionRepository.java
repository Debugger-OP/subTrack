package com.example.subscriptiontracker.repository;

import org.springframework.data.mongodb.repository.MongoRepository;
import com.example.subscriptiontracker.model.Subscription;

public interface SubscriptionRepository 
       extends MongoRepository<Subscription, String> {
}