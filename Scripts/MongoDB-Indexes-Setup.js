// ============================================================================
// MongoDB Indexes for Serilog ApplicationLogs Collection
// ============================================================================
// This script creates optimized indexes for fast error querying and log management
// Run this in MongoDB Shell or MongoDB Compass
//
// Usage:
//   mongosh "mongodb://localhost:27017/YourDatabaseName" < MongoDB-Indexes-Setup.js
//   OR copy-paste into MongoDB Compass > Database > Collection > Indexes tab
// ============================================================================

// IMPORTANT: Replace with your actual database and collection name
const dbName = "JCLogs";  // Change this to match MongoDB:DatabaseName in appsettings
const collectionName = "ApplicationLogs";  // Default from Program.cs

// Use the database
use(dbName);

print("=== Creating indexes for collection: " + collectionName + " ===\n");

// ============================================================================
// INDEX 1: Compound Index - Level + Timestamp (DESC)
// Purpose: Fast querying for errors/warnings sorted by latest first
// Use Case: db.ApplicationLogs.find({ Level: "Error" }).sort({ Timestamp: -1 })
// ============================================================================
db[collectionName].createIndex(
    { 
        Level: 1,           // Ascending (categorical data)
        Timestamp: -1       // Descending (latest first)
    },
    { 
        name: "idx_level_timestamp",
        background: true 
    }
);
print("? Created: idx_level_timestamp (Level ASC + Timestamp DESC)");

// ============================================================================
// INDEX 2: Timestamp Index (DESC)
// Purpose: Fast sorting by time for general queries
// Use Case: db.ApplicationLogs.find().sort({ Timestamp: -1 }).limit(100)
// ============================================================================
db[collectionName].createIndex(
    { 
        Timestamp: -1 
    },
    { 
        name: "idx_timestamp_desc",
        background: true 
    }
);
print("? Created: idx_timestamp_desc (Timestamp DESC)");

// ============================================================================
// INDEX 3: UtcTimestamp Index (DESC) - Alternative time index
// Purpose: Backup index if UtcTimestamp is used instead of Timestamp
// Use Case: db.ApplicationLogs.find().sort({ UtcTimestamp: -1 })
// ============================================================================
db[collectionName].createIndex(
    { 
        UtcTimestamp: -1 
    },
    { 
        name: "idx_utc_timestamp_desc",
        background: true 
    }
);
print("? Created: idx_utc_timestamp_desc (UtcTimestamp DESC)");

// ============================================================================
// INDEX 4: Compound Index - Level + UtcTimestamp (DESC)
// Purpose: Alternative compound index using UtcTimestamp
// Use Case: db.ApplicationLogs.find({ Level: "Error" }).sort({ UtcTimestamp: -1 })
// ============================================================================
db[collectionName].createIndex(
    { 
        Level: 1,
        UtcTimestamp: -1 
    },
    { 
        name: "idx_level_utc_timestamp",
        background: true 
    }
);
print("? Created: idx_level_utc_timestamp (Level ASC + UtcTimestamp DESC)");

// ============================================================================
// INDEX 5: SourceContext Index
// Purpose: Fast filtering by source (namespace/class)
// Use Case: db.ApplicationLogs.find({ "Properties.SourceContext": "JC.Server.Controllers.UserController" })
// ============================================================================
db[collectionName].createIndex(
    { 
        "Properties.SourceContext": 1 
    },
    { 
        name: "idx_source_context",
        background: true 
    }
);
print("? Created: idx_source_context (Properties.SourceContext ASC)");

// ============================================================================
// INDEX 6: Exception Index (Sparse)
// Purpose: Fast querying for logs with exceptions
// Use Case: db.ApplicationLogs.find({ "Properties.Exception": { $exists: true } })
// Sparse: Only index documents that have Exception field (saves space)
// ============================================================================
db[collectionName].createIndex(
    { 
        "Properties.Exception": 1 
    },
    { 
        name: "idx_exception",
        sparse: true  // Only index documents with Exception field
    }
);
print("? Created: idx_exception (Properties.Exception - Sparse)");

// ============================================================================
// INDEX 8: ErrorCode Index
// Purpose: Fast lookup by error code for support/debugging
// Use Case: db.ApplicationLogs.find({ "Properties.ErrorCode": "REF-X5IT" })
// ============================================================================
db[collectionName].createIndex(
    { 
        "Properties.ErrorCode": 1 
    },
    { 
        name: "idx_error_code",
        background: true
    }
);
print("? Created: idx_error_code (Properties.ErrorCode ASC)");

// ============================================================================
// INDEX 9: Compound Index - ErrorTime + ErrorCode
// Purpose: Fast filtering by error time and code combination
// Use Case: db.ApplicationLogs.find({ "Properties.ErrorTime": "11:21:56", "Properties.ErrorCode": "REF-X5IT" })
// ============================================================================
db[collectionName].createIndex(
    { 
        "Properties.ErrorTime": 1,
        "Properties.ErrorCode": 1 
    },
    { 
        name: "idx_error_time_code",
        background: true
    }
);
print("? Created: idx_error_time_code (Properties.ErrorTime + ErrorCode)");

// ============================================================================
// INDEX 10: TTL Index (Optional - Auto-delete old logs)
// Purpose: Automatically delete logs older than 90 days
// WARNING: Uncomment ONLY if you want automatic log deletion
// ============================================================================
// UNCOMMENT BELOW TO ENABLE AUTO-DELETE (90 days retention)
/*
db[collectionName].createIndex(
    { 
        Timestamp: 1  // Must be ascending for TTL
    },
    { 
        name: "idx_ttl_90days",
        expireAfterSeconds: 7776000,  // 90 days = 90 * 24 * 60 * 60
        background: true 
    }
);
print("? Created: idx_ttl_90days (TTL Index - 90 days retention)");
*/
print("? TTL Index (auto-delete) is DISABLED by default - Edit script to enable");

// ============================================================================
// Show all indexes created
// ============================================================================
print("\n=== All Indexes in Collection ===");
printjson(db[collectionName].getIndexes());

print("\n=== Index Statistics ===");
print("Collection: " + collectionName);
print("Total Indexes: " + db[collectionName].getIndexes().length);
print("\n? Index setup completed!");

// ============================================================================
// EXAMPLE QUERIES THAT WILL USE THESE INDEXES
// ============================================================================
print("\n=== Example Optimized Queries ===\n");
print("// 1. Get latest 50 errors");
print('db.ApplicationLogs.find({ Level: "Error" }).sort({ Timestamp: -1 }).limit(50);\n');

print("// 2. Get errors with exceptions in last 24 hours");
print('db.ApplicationLogs.find({ ');
print('  Level: "Error",');
print('  Timestamp: { $gte: new Date(Date.now() - 24*60*60*1000) },');
print('  "Properties.Exception": { $exists: true }');
print('}).sort({ Timestamp: -1 });\n');

print("// 3. Get errors from specific controller");
print('db.ApplicationLogs.find({ ');
print('  Level: "Error",');
print('  "Properties.SourceContext": { $regex: "UserController" }');
print('}).sort({ Timestamp: -1 }).limit(20);\n');

print("// 4. Get all Fatal errors");
print('db.ApplicationLogs.find({ Level: "Fatal" }).sort({ Timestamp: -1 });\n');

print("// 5. Count errors per day");
print('db.ApplicationLogs.aggregate([');
print('  { $match: { Level: { $in: ["Error", "Fatal"] } } },');
print('  { $group: { ');
print('      _id: { $dateToString: { format: "%Y-%m-%d", date: "$Timestamp" } },');
print('      count: { $sum: 1 }');
print('  }},');
print('  { $sort: { _id: -1 } }');
print(']);\n');

print("// 6. Search by Error Code (NEW - Optimized)");
print('db.ApplicationLogs.find({ "Properties.ErrorCode": "REF-X5IT" });\n');

print("// 7. Search by Error Time and Code (NEW - Optimized)");
print('db.ApplicationLogs.find({ ');
print('  "Properties.ErrorTime": "11:21:56",');
print('  "Properties.ErrorCode": "REF-X5IT"');
print('});\n');

print("// 8. Search errors by time range (NEW)");
print('db.ApplicationLogs.find({ ');
print('  Level: "Error",');
print('  "Properties.ErrorTime": { $gte: "11:00:00", $lte: "12:00:00" }');
print('}).sort({ Timestamp: -1 });\n');
