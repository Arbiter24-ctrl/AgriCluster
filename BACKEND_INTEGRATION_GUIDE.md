# AgriCluster Backend Integration Guide

## Overview

This document provides comprehensive specifications for integrating the AgriCluster mobile application with the backend server. The system is currently configured to use mock data but is production-ready for real API integration.

## Quick Start - Integration Steps

1. **Configure Environment**
   ```bash
   cp .env.example .env.local
   # Edit .env.local with your backend URL
   EXPO_PUBLIC_API_URL=http://your-backend.com/api
   EXPO_PUBLIC_USE_MOCK_DATA=false
   ```

2. **Switch API Service**
   ```typescript
   // In files that import from services/api.ts, replace with:
   import * as api from '@/services/api-enhanced';
   ```

3. **Deploy Backend**
   Implement the endpoints listed below

4. **Test Integration**
   Run the mobile app - it will automatically use real APIs

---

## Architecture Overview

```
┌─────────────────────────────────────────────────────────────┐
│                        Mobile App                           │
│  (React Native with React Router & Expo)                   │
└────────────────────────┬────────────────────────────────────┘
                         │
                    HTTP/REST API
                         │
┌────────────────────────▼────────────────────────────────────┐
│                    Backend Server                           │
│  (Node.js, Python, Java, etc.)                             │
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Authentication Layer (JWT/OAuth)                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                         │                                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  API Routes                                         │   │
│  │  - /api/auth/*          (Login, Register, Profile)  │   │
│  │  - /api/matches/*       (Match recommendation)      │   │
│  │  - /api/clusters/*      (Geospatial clustering)     │   │
│  │  - /api/produce/*       (Produce listings)          │   │
│  │  - /api/requirements/*  (Buyer requirements)        │   │
│  │  - /api/chats/*         (Messaging)                 │   │
│  │  - /api/notifications/* (Notifications)            │   │
│  │  - /api/dashboard/*     (Dashboard stats)           │   │
│  └─────────────────────────────────────────────────────┘   │
│                         │                                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  AI/ML Models                                       │   │
│  │  - Sentence-BERT (Semantic Matching)                │   │
│  │  - DBSCAN (Geospatial Clustering)                   │   │
│  │  - Match Ranking & Prioritization                   │   │
│  └─────────────────────────────────────────────────────┘   │
│                         │                                   │
│  ┌─────────────────────────────────────────────────────┐   │
│  │  Database                                           │   │
│  │  - PostgreSQL / MongoDB                             │   │
│  │  - User Profiles                                    │   │
│  │  - Produce Listings                                 │   │
│  │  - Requirements                                     │   │
│  │  - Matches & Interactions                           │   │
│  │  - Chat Messages                                    │   │
│  │  - Notifications                                    │   │
│  └─────────────────────────────────────────────────────┘   │
└─────────────────────────────────────────────────────────────┘
```

---

## API Endpoints Specification

### Authentication

#### POST /api/auth/login
Login with email and password

**Request:**
```json
{
  "email": "farmer@agricluster.com",
  "password": "securePassword123"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": {
    "profile": {
      "id": "user-123",
      "name": "John Farmer",
      "email": "farmer@agricluster.com",
      "location": "Nairobi",
      "businessType": "farmer"
    },
    "accessToken": "eyJhbGciOiJIUzI1NiIsInR...",
    "refreshToken": "eyJhbGciOiJIUzI1NiIsInR..."
  }
}
```

**Error (401):**
```json
{
  "success": false,
  "error": "Invalid email or password",
  "code": "INVALID_CREDENTIALS"
}
```

---

#### POST /api/auth/register
Create new user account

**Request:**
```json
{
  "name": "John Farmer",
  "email": "farmer@agricluster.com",
  "password": "securePassword123",
  "location": "Nairobi",
  "businessType": "farmer"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "profile": { /* UserProfile */ },
    "accessToken": "...",
    "refreshToken": "..."
  }
}
```

---

#### GET /api/auth/profile
Get current authenticated user profile

**Headers:**
```
Authorization: Bearer {accessToken}
Content-Type: application/json
```

**Response (200):**
```json
{
  "success": true,
  "data": { /* UserProfile */ }
}
```

---

#### PUT /api/auth/profile
Update user profile

**Request:**
```json
{
  "name": "John Farmer Updated",
  "location": "Kisumu"
}
```

**Response (200):**
```json
{
  "success": true,
  "data": { /* Updated UserProfile */ }
}
```

---

### Produce Listings

#### POST /api/produce
Create new produce listing

**Request:**
```json
{
  "cropName": "Maize",
  "volumeKg": 500,
  "harvestDate": "2026-04-05",
  "quality": "Grade A",
  "price": 45,
  "image": "base64_encoded_image_string_or_url"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "prod-123",
    "cropName": "Maize",
    "volumeKg": 500,
    "harvestDate": "2026-04-05T00:00:00Z",
    "quality": "Grade A",
    "price": 45,
    "image": "...",
    "userId": "user-123",
    "createdAt": "2026-04-03T10:30:00Z"
  }
}
```

---

#### GET /api/produce?limit=50&offset=0
Get all produce listings (paginated)

**Response (200):**
```json
{
  "success": true,
  "data": [
    { /* ProduceItem */ },
    { /* ProduceItem */ }
  ],
  "pagination": {
    "total": 250,
    "limit": 50,
    "offset": 0
  }
}
```

---

### Buyer Requirements

#### POST /api/requirements
Create new buyer requirement

**Request:**
```json
{
  "commodity": "Tomatoes",
  "buyerVolume": 200,
  "preferredDate": "2026-04-10",
  "radiusKm": 50,
  "location": "Nairobi",
  "image": "base64_or_url"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": { /* RequirementItem */ }
}
```

---

### Matching & Recommendations

#### GET /api/matches?limit=50&offset=0&category=&distance=
Get recommended matches for current user

**Query Parameters:**
- `limit`: Number of matches (default: 50)
- `offset`: Pagination offset (default: 0)
- `category`: Filter by crop/commodity (optional)
- `distance`: Max distance in km (optional)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "match-1",
      "name": "ABC Farm",
      "crop": "Maize",
      "volumeKg": 500,
      "distanceKm": 15,
      "similarityScore": 92,
      "location": "Thika",
      "businessType": "farmer"
    }
  ]
}
```

**Algorithm Notes:**
- Use Sentence-BERT to compute semantic similarity between buyer requirements and farmer listings
- Score should be 0-100, higher = better match
- Rank by similarity score, then by distance

---

#### POST /api/matches/semantic
Semantic search for matches

**Request:**
```json
{
  "query": "Looking for fresh high-quality maize for bulk purchase",
  "limit": 20
}
```

**Response (200):**
```json
{
  "success": true,
  "data": [
    { /* MatchItem with similarityScore */ }
  ]
}
```

---

### Geospatial Clustering

#### GET /api/clusters
Get DBSCAN-clustered supply regions

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "cluster-1",
      "name": "Nairobi Supply Cluster",
      "location": "Nairobi County",
      "farmCount": 7,
      "radiusKm": 12,
      "totalVolumeKg": 38000,
      "viabilityScore": 3.17,
      "centroid": {
        "latitude": -1.2921,
        "longitude": 36.8219
      }
    }
  ]
}
```

**Viability Score Calculation:**
```
Score = (Total Volume in Cluster / Cluster Radius in KM) / 250
- Higher score = more viable for bulk purchase
- Accounts for both volume and accessibility
```

---

#### GET /api/map/markers
Get map markers for visualization

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "match-1",
      "name": "Farm Name",
      "latitude": -1.2921,
      "longitude": 36.8219,
      "crop": "Maize",
      "volumeKg": 500,
      "businessType": "farmer"
    }
  ]
}
```

---

### Messaging

#### GET /api/chats/threads
Get all chat threads for current user

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "threadId": "t-1",
      "matchId": "match-101",
      "lastActive": "2026-04-03T15:30:00Z",
      "unread": 2,
      "lastMessage": "Are you ready to complete this transaction?"
    }
  ]
}
```

---

#### GET /api/chats/threads/{threadId}/messages
Get messages in a chat thread

**Query Parameters:**
- `limit`: Number of messages (default: 50)
- `offset`: Pagination offset (default: 0)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "msg-1",
      "threadId": "t-1",
      "sender": "user-123",
      "text": "Are you ready to complete this transaction?",
      "timestamp": "2026-04-03T15:30:00Z",
      "read": true
    }
  ]
}
```

---

#### POST /api/chats/threads/{threadId}/messages
Send a message in a chat thread

**Request:**
```json
{
  "message": "Yes, I am ready to proceed with the transaction"
}
```

**Response (201):**
```json
{
  "success": true,
  "data": {
    "id": "msg-newly-created",
    "threadId": "t-1",
    "sender": "current-user-id",
    "text": "Yes, I am ready to proceed with the transaction",
    "timestamp": "2026-04-03T15:32:00Z",
    "read": false
  }
}
```

---

### Notifications

#### GET /api/notifications?limit=50&unread=false
Get notifications for current user

**Query Parameters:**
- `limit`: Number of notifications (default: 50)
- `unread`: Only unread notifications (optional, boolean)

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "id": "n-1",
      "title": "New match found",
      "message": "A high-quality maize supplier is nearby",
      "type": "NEW_MATCH",
      "read": false,
      "timestamp": "2026-04-03T14:45:00Z"
    }
  ]
}
```

---

#### PUT /api/notifications/{notificationId}/read
Mark notification as read

**Response (200):**
```json
{
  "success": true,
  "data": { /* Updated NotificationItem */ }
}
```

---

### Dashboard

#### GET /api/dashboard/stats
Get dashboard statistics for current user

**Response (200):**
```json
{
  "success": true,
  "data": [
    {
      "title": "Total Produce Listed",
      "value": 12,
      "subtitle": "Items in inventory"
    },
    {
      "title": "Active Matches",
      "value": 45,
      "subtitle": "Potential connections"
    },
    {
      "title": "Available Connections",
      "value": 250,
      "subtitle": "Farmers & buyers nearby"
    }
  ]
}
```

---

## Error Handling

All endpoints follow this error format:

**Error Response (4xx/5xx):**
```json
{
  "success": false,
  "error": "Descriptive error message",
  "code": "ERROR_CODE",
  "details": {
    /* Additional error information */
  }
}
```

**Common Error Codes:**
- `INVALID_CREDENTIALS` - Login failed (401)
- `UNAUTHORIZED` - Missing/invalid auth token (401)
- `FORBIDDEN` - User lacks permission (403)
- `NOT_FOUND` - Resource not found (404)
- `VALIDATION_ERROR` - Invalid request data (400)
- `INTERNAL_ERROR` - Server error (500)
- `TIMEOUT` - Request timeout (408)
- `NETWORK_ERROR` - Connection error (503)

---

## Authentication

### JWT Bearer Token

All authenticated endpoints require:

```
Authorization: Bearer {accessToken}
```

### Token Refresh

When accessToken expires, use refreshToken:

```
POST /api/auth/refresh
{
  "refreshToken": "eyJhbGciOiJIUzI1NiIsInR..."
}
```

Response:
```json
{
  "success": true,
  "data": {
    "accessToken": "new-token",
    "refreshToken": "new-refresh-token"
  }
}
```

---

## Data Types

### UserProfile
```typescript
{
  id: string;
  name: string;
  email: string;
  location: string;
  businessType: 'farmer' | 'buyer';
  phone?: string;
  farmName?: string;
  businessName?: string;
  description?: string;
  avatar?: string;
}
```

### ProduceItem
```typescript
{
  id: string;
  cropName: string;
  volumeKg: number;
  harvestDate: string; // ISO 8601
  quality: string;
  price?: number;
  userId: string;
  location: string;
  latitude: number;
  longitude: number;
  image?: string;
  createdAt: string;
  updatedAt: string;
}
```

### RequirementItem
```typescript
{
  id: string;
  commodity: string;
  buyerVolume: number;
  preferredDate: string; // ISO 8601
  radiusKm: number;
  location: string;
  userId: string;
  latitude: number;
  longitude: number;
  image?: string;
  createdAt: string;
  updatedAt: string;
}
```

### MatchItem
```typescript
{
  id: string;
  name: string;
  crop: string;
  volumeKg: number;
  distanceKm: number;
  similarityScore: number; // 0-100
  location: string;
  latitude: number;
  longitude: number;
  businessType: 'farmer' | 'buyer';
}
```

### ClusterInfo
```typescript
{
  id: string;
  name: string;
  location: string;
  farmCount: number;
  radiusKm: number;
  totalVolumeKg: number;
  viabilityScore: number;
  centroid: {
    latitude: number;
    longitude: number;
  };
}
```

---

## Migration Guide

### Step 1: Update Environment Variables

```bash
# .env.local
EXPO_PUBLIC_API_URL=http://localhost:3000/api  # Your backend URL
EXPO_PUBLIC_USE_MOCK_DATA=false                 # Switch to real API
```

### Step 2: Replace API Imports

**Old (mock data):**
```typescript
import * as api from '@/services/api';
```

**New (enhanced with backend support):**
```typescript
import * as api from '@/services/api-enhanced';
```

### Step 3: Handle New Error Types

```typescript
import { ApiError } from '@/services/api-enhanced';

try {
  const result = await api.login(email, password);
} catch (error) {
  if (error instanceof ApiError) {
    console.error(`Error: ${error.code} - ${error.message}`);
    if (error.status === 401) {
      // Handle authentication error
    }
  }
}
```

### Step 4: Implement Token Management

```typescript
import { setAuthToken, getAuthToken, clearAuthToken } from '@/services/api-enhanced';

// Login
const { profile, accessToken } = await api.login(email, password);
setAuthToken({ accessToken, expiresIn: 3600 });

// Logout
clearAuthToken();
```

---

## Security Considerations

1. **HTTPS Only**: Always use HTTPS in production
2. **Token Storage**: Store access tokens in memory, refresh tokens with reasonable security
3. **CORS**: Configure CORS properly on backend
4. **Rate Limiting**: Implement rate limiting to prevent abuse
5. **Input Validation**: Validate all inputs on both client and server
6. **SQL Injection**: Use parameterized queries
7. **XSS Protection**: Sanitize user inputs
8. **CSRF Protection**: Use CSRF tokens for state-changing operations

---

## Deployment Checklist

- [ ] Backend server deployed and accessible
- [ ] Database configured and migrated
- [ ] Environment variables set correctly
- [ ] SSL certificate configured
- [ ] CORS headers configured
- [ ] Rate limiting enabled
- [ ] Logging and monitoring set up
- [ ] Backup strategy implemented
- [ ] API documentation published
- [ ] Mobile app tested with real backend
- [ ] Error handling tested
- [ ] Performance tested under load
- [ ] Security audit completed
