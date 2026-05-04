
```javascript
import Anthropic from "@anthropic-ai/sdk";
import * as readline from "readline";

const client = new Anthropic();

// Interface for readline
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Function to prompt user
function prompt(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// Main financial news sentiment analysis
async function analyzeFinancialNewsSentiment() {
  console.log("\n=== Financial News Sentiment Analysis Bot ===");
  console.log("Analyze the sentiment of financial news articles\n");

  const conversationHistory = [];

  console.log(
    'Enter financial news headlines or articles to analyze. Type "quit" to exit.\n'
  );

  // System message for the sentiment analyzer
  const systemPrompt = `You are an expert financial sentiment analyzer. Your role is to:
1. Analyze financial news, headlines, and articles for sentiment
2. Determine if the sentiment is positive (bullish), negative (bearish), or neutral
3. Provide a confidence score from 0-100%
4. Explain the key factors driving the sentiment
5. Identify relevant sectors or stocks mentioned
6. Provide investment implications

Format your analysis as:
- Overall Sentiment: [Positive/Negative/Neutral]
- Confidence: [0-100%]
- Key Drivers: [List main factors]
- Sectors/Stocks Mentioned: [List any mentioned]
- Investment Implication: [Brief analysis]
- Detailed Analysis: [Explanation]`;

  let continueAnalysis = true;

  while (continueAnalysis) {
    const userInput = await prompt("\nEnter financial news to analyze: ");

    if (userInput.toLowerCase() === "quit") {
      continueAnalysis = false;
      break;
    }

    if (!userInput.trim()) {
      console.log("Please enter some financial news to analyze.");
      continue;
    }

    // Add user message to conversation history
    conversationHistory.push({
      role: "user",
      content: userInput,
    });

    try {
      console.log("\nAnalyzing sentiment...\n");

      // Call Claude API with conversation history
      const response = await client.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 1024,
        system: systemPrompt,
        messages: conversationHistory,
      });

      const assistantMessage =
        response.content[0].type === "text" ? response.content[0].text : "";

      // Add assistant response to conversation history
      conversationHistory.push({
        role: "assistant",
        content: assistantMessage,
      });

      console.log("Analysis Results:");
      console.log("================");
      console.log(assistantMessage);
      console.log("\n" + "=".repeat(50));

      // Ask if user wants to continue
      const continueChoice = await prompt(
        "\nWould you like to analyze another news item? (yes/no): "
      );
      if (
        continueChoice.toLowerCase() !== "yes" &&
        continueChoice.toLowerCase() !== "y"
      ) {
        continueAnalysis = false;
      }
    } catch (error) {
      console.error("Error analyzing sentiment:", error.message);
    }
  }

  console.log("\nThank you for using the Financial News Sentiment Analysis Bot!");
  rl.close();
}

// Demo mode with example financial news
async function runDemo() {
  console.log("=== Financial News Sentiment Analysis Bot - Demo Mode ===\n");

  const exampleNews = [
    "Apple Inc. reports record Q4 earnings, beating analyst expectations by 15%. iPhone 15 sales surge drives revenue growth as company expands into emerging markets.",
    "Tech stocks plunge following Fed's surprise interest rate hike announcement. Nasdaq falls 3.2% on concerns about corporate profitability in higher rate environment.",
    "Oil prices remain stable as OPEC maintains production cuts. Market sentiment mixed with geopolitical tensions balanced by demand concerns.",
  ];

  const systemPrompt = `You are an expert financial sentiment analyzer. Your role is to:
1. Analyze financial news, headlines, and articles for sentiment
2. Determine if the sentiment is positive (bullish), negative (bearish), or neutral
3. Provide a confidence score from 0-100%
4. Explain the key factors driving the sentiment
5. Identify relevant sectors or stocks mentioned
6. Provide investment implications

Format your analysis as:
- Overall Sentiment: [Positive/Negative/Neutral]
- Confidence: [0-100%]
- Key Drivers: [List main factors]
- Sectors/Stocks Mentioned: [List any mentioned]
- Investment Implication: [Brief analysis]
- Detailed Analysis: [Explanation]`;

  for (let i = 0; i < exampleNews.length; i++) {
    const newsItem = exampleNews[i];
    console.log(`\nAnalyzing News Item ${i + 1}:`);
    console.log("-".repeat(50));
    console.log(`News: ${newsItem}\n`);

    try {
      const response = await client.messages.create({
        model: "claude-3-5-sonnet-20241022",
        max_tokens: 500,
        system: systemPrompt,
        messages: [
          {
            role: "user",
            content: `Analyze the sentiment of this financial news: ${newsItem}`,
          },
        ],
      });

      const analysis =
        response.content[0].type === "text" ? response.content[0].text : "";

      console.log("Sentiment Analysis:");
      console.log(analysis);
      console.log("\n" + "=".repeat(50));

      // Small delay between requests
      await new Promise((resolve) => setTimeout(resolve, 1000));
    } catch (error) {
      console.error("Error analyzing news item:", error.message);
    }
  }

  console.log(
    