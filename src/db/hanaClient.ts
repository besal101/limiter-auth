import * as hanaClient from "@sap/hana-client";
import { databaseConfig } from "../config/database.config";

type DatabaseKey = keyof typeof databaseConfig;

export class HanaClient {
  private connection: hanaClient.Connection;
  private config: (typeof databaseConfig)[DatabaseKey] | null = null;

  constructor() {
    this.connection = hanaClient.createConnection();
  }

  // Connect to the SAP HANA database
  public connect(db: DatabaseKey): Promise<void> {
    this.config = databaseConfig[db];
    if (!this.config) {
      throw new Error(`Database configuration for ${db} not found`);
    }

    return new Promise((resolve, reject) => {
      this.connection.connect(this.config, (err) => {
        if (err) {
          console.error("Error connecting to SAP HANA:", err);
          return reject(err);
        }
        console.log(`Connected to SAP HANA database: ${db}`);
        resolve();
      });
    });
  }

  // Execute a stored procedure or query
  public async executeQuery(sql: string): Promise<any> {
    if (!this.config) {
      throw new Error("Not connected to any database");
    }

    return new Promise((resolve, reject) => {
      this.connection.exec(sql, (err, result) => {
        if (err) {
          console.error("Error executing query:", err);
          reject(err);
        } else {
          resolve(result);
        }
      });
    });
  }

  // Close the connection
  public close(): void {
    this.connection.disconnect((err) => {
      if (err) {
        console.error("Error disconnecting from SAP HANA:", err);
      } else {
        console.log("Disconnected from SAP HANA database");
      }
    });
  }
}
