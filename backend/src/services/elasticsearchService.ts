import dotenv from "dotenv";
import fs from "fs";
import { Client } from "@elastic/elasticsearch";

dotenv.config();

export const EMAIL_INDEX = "emails";

export const elasticClient = new Client({
  node: "https://localhost:9200",

  auth: {
    username: "elastic",
    password: process.env.ELASTIC_PASSWORD!,
  },

  tls: {
    ca: fs.readFileSync(
      "C:/elasticsearch/elasticsearch-9.5.3/config/certs/http_ca.crt"
    ),
    rejectUnauthorized: true,
  },
});

/*
 * Create the emails index if it doesn't exist.
 */
export async function ensureEmailIndex() {
  const exists = await elasticClient.indices.exists({
    index: EMAIL_INDEX,
  });

  if (!exists) {
    await elasticClient.indices.create({
      index: EMAIL_INDEX,
      mappings: {
        properties: {
          id: {
            type: "integer",
          },
          to: {
            type: "text",
          },
          subject: {
            type: "text",
          },
          body: {
            type: "text",
          },
          scheduledAt: {
            type: "date",
          },
          status: {
            type: "keyword",
          },
          createdAt: {
            type: "date",
          },
        },
      },
    });

    console.log("Elasticsearch index created");
  }
}

/*
 * Add an email to Elasticsearch.
 */
export async function indexEmail(email: {
  id: number;
  to: string;
  subject: string;
  body: string;
  scheduledAt: string;
  status: string;
  createdAt: string;
}) {
  await elasticClient.index({
    index: EMAIL_INDEX,
    id: String(email.id),
    document: email,
  });

  console.log(`Email ${email.id} indexed in Elasticsearch`);
}

/*
 * Search emails.
 */
export async function searchEmails(query: string) {
  const result = await elasticClient.search({
    index: EMAIL_INDEX,
    query: {
      multi_match: {
        query,
        fields: ["to", "subject", "body"],
      },
    },
  });

  return result.hits.hits;
}