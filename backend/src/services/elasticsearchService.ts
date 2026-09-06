import dotenv from "dotenv";
import fs from "fs";
import { Client } from "@elastic/elasticsearch";

dotenv.config();

export const EMAIL_INDEX = "emails";

const elasticsearchUrl =
  process.env.ELASTICSEARCH_URL || "https://localhost:9200";

const elasticsearchUsername =
  process.env.ELASTICSEARCH_USERNAME || "elastic";

const elasticsearchPassword =
  process.env.ELASTICSEARCH_PASSWORD ||
  process.env.ELASTIC_PASSWORD;

const caPath = process.env.ELASTICSEARCH_CA_PATH;

const clientOptions: any = {
  node: elasticsearchUrl,

  auth: {
    username: elasticsearchUsername,
    password: elasticsearchPassword,
  },
};

// Use CA only when running Elasticsearch locally.
// Cloud Elasticsearch normally does not need the local CA file.
if (caPath && fs.existsSync(caPath)) {
  clientOptions.tls = {
    ca: fs.readFileSync(caPath),
    rejectUnauthorized: true,
  };
}

export const elasticClient = new Client(clientOptions);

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

  console.log(
    `Email ${email.id} indexed in Elasticsearch`
  );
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