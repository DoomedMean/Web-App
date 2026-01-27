# .NET Microservices Architecture

A production-ready microservices architecture built with .NET 10, featuring modular services, API Gateway, and Docker containerization.

## ??? Architecture Overview

```
???????????????
?   Gateway   ?  (Port 5000) - API Gateway with Ocelot
?  (Ocelot)   ?
???????????????
       ?
       ???????????????????????????????????
       ?                ?                ?
???????????????  ??????????????  ???????????????
?  User.API   ?  ?Product.API ?  ?  Future     ?
? (Port 5001) ?  ?(Port 5002) ?  ?  Services   ?
???????????????  ??????????????  ???????????????
       ?                ?
       ??????????????????
                ?
         ???????????????
         ?   Common    ?
         ?   Library   ?
         ???????????????
```

## ?? Project Structure

```
Web-App/
??? src/
?   ??? Common/                    # Shared library
?   ?   ??? Models/
?   ?   ?   ??? BaseEntity.cs     # Base entity for all models
?   ?   ?   ??? ApiResponse.cs    # Standardized API response
?   ?   ??? Filters/
?   ?       ??? GlobalExceptionFilter.cs
?   ?
?   ??? Gateway/                   # API Gateway (Ocelot)
?   ?   ??? ocelot.json           # Route configuration
?   ?   ??? Program.cs
?   ?   ??? Dockerfile
?   ?
?   ??? Services/
?       ??? User/
?       ?   ??? User.API/         # User microservice
?       ?       ??? Controllers/
?       ?       ??? Services/
?       ?       ??? Repositories/
?       ?       ??? Models/
?       ?       ??? DTOs/
?       ?       ??? Dockerfile
?       ?
?       ??? Product/
?           ??? Product.API/      # Product microservice
?               ??? Controllers/
?               ??? Services/
?               ??? Repositories/
?               ??? Models/
?               ??? DTOs/
?               ??? Dockerfile
?
??? docker-compose.yml
```

## ?? Services

### 1. **Gateway Service** (Port 5000)
- API Gateway using Ocelot
- Routes requests to appropriate microservices
- Centralized entry point

### 2. **User Service** (Port 5001)
- User management operations
- CRUD operations for users
- Features:
  - Create, Read, Update, Delete users
  - User authentication preparation
  - Username/Email management

**Endpoints:**
- `GET /api/users` - Get all users
- `GET /api/users/{id}` - Get user by ID
- `POST /api/users` - Create new user
- `PUT /api/users/{id}` - Update user
- `DELETE /api/users/{id}` - Delete user

### 3. **Product Service** (Port 5002)
- Product catalog management
- CRUD operations for products
- Features:
  - Product inventory management
  - Category-based filtering
  - Stock tracking

**Endpoints:**
- `GET /api/products` - Get all products
- `GET /api/products/{id}` - Get product by ID
- `GET /api/products/category/{category}` - Get products by category
- `POST /api/products` - Create new product
- `PUT /api/products/{id}` - Update product
- `DELETE /api/products/{id}` - Delete product

## ??? Technology Stack

- **.NET 10** - Latest .NET framework
- **ASP.NET Core Web API** - RESTful API framework
- **Ocelot** - API Gateway
- **Swagger/OpenAPI** - API documentation
- **Docker** - Containerization
- **Docker Compose** - Multi-container orchestration

## ?? Getting Started

### Prerequisites

- .NET 10 SDK
- Docker Desktop (optional, for containerized deployment)
- Visual Studio 2022 or VS Code

### Running Locally (Without Docker)

1. **Clone the repository**
   ```bash
   git clone https://github.com/DoomedMean/Web-App.git
   cd Web-App
   ```

2. **Restore dependencies**
   ```bash
   dotnet restore
   ```

3. **Run each service** (in separate terminals):

   ```bash
   # Terminal 1 - User Service
   cd src/Services/User/User.API
   dotnet run
   
   # Terminal 2 - Product Service
   cd src/Services/Product/Product.API
   dotnet run
   
   # Terminal 3 - Gateway
   cd src/Gateway
   dotnet run
   ```

4. **Access the services:**
   - Gateway: http://localhost:5000/swagger
   - User Service: http://localhost:5001/swagger
   - Product Service: http://localhost:5002/swagger

### Running with Docker

1. **Build and run all services**
   ```bash
   docker-compose up --build
   ```

2. **Access the Gateway**
   - Gateway: http://localhost:5000/swagger

3. **Stop all services**
   ```bash
   docker-compose down
   ```

## ?? Testing the APIs

### Create a User
```bash
curl -X POST http://localhost:5000/api/users \
  -H "Content-Type: application/json" \
  -d '{
    "username": "john_doe",
    "email": "john@example.com",
    "password": "SecurePass123",
    "firstName": "John",
    "lastName": "Doe"
  }'
```

### Create a Product
```bash
curl -X POST http://localhost:5000/api/products \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Laptop",
    "description": "High-performance laptop",
    "price": 1299.99,
    "stock": 50,
    "category": "Electronics"
  }'
```

### Get All Users
```bash
curl http://localhost:5000/api/users
```

### Get All Products
```bash
curl http://localhost:5000/api/products
```

## ?? Development Guidelines

### Adding a New Microservice

1. **Create new service project**
   ```bash
   dotnet new webapi -n YourService.API -o src/Services/YourService/YourService.API
   ```

2. **Add reference to Common library**
   ```bash
   dotnet add src/Services/YourService/YourService.API reference src/Common/Common.csproj
   ```

3. **Implement following structure:**
   - Models (inherit from BaseEntity)
   - DTOs (Data Transfer Objects)
   - Repositories (data access layer)
   - Services (business logic)
   - Controllers (API endpoints)

4. **Update Gateway routing** in `src/Gateway/ocelot.json`

5. **Add to docker-compose.yml**

### Common Library Usage

The `Common` library provides shared functionality:

- **BaseEntity**: Base class for all entities with Id, CreatedAt, UpdatedAt
- **ApiResponse<T>**: Standardized response wrapper
- **GlobalExceptionFilter**: Centralized exception handling

Example usage:
```csharp
public class YourModel : BaseEntity
{
    public string Name { get; set; }
}

// In controller
return Ok(ApiResponse<YourDto>.SuccessResponse(data));
```

## ?? Architecture Patterns

### Clean Architecture
- **Controllers**: Handle HTTP requests
- **Services**: Business logic layer
- **Repositories**: Data access layer
- **Models**: Domain entities
- **DTOs**: Data transfer objects

### Microservices Principles
- ? Single Responsibility
- ? Independent Deployment
- ? Decentralized Data Management
- ? API Gateway Pattern
- ? Containerization Ready

## ?? Security Considerations

Current implementation includes:
- Password hashing (basic implementation)
- Global exception handling
- Input validation through DTOs

**Recommended additions:**
- JWT Authentication
- Rate limiting
- HTTPS enforcement
- Input sanitization
- Database encryption

## ??? Data Persistence

Currently using **in-memory storage** for demonstration. For production:

1. **Add Entity Framework Core**
   ```bash
   dotnet add package Microsoft.EntityFrameworkCore.SqlServer
   ```

2. **Replace repositories** with EF Core DbContext

3. **Add database per service** or shared database based on requirements

## ?? Scaling Considerations

- Each service can be scaled independently
- Use Kubernetes for orchestration in production
- Add Redis for distributed caching
- Implement message queues (RabbitMQ/Kafka) for async communication
- Add health checks and monitoring

## ?? Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## ?? License

This project is licensed under the MIT License.

---

**Built with ?? using .NET 10**


