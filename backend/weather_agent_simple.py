from langchain.agents import AgentExecutor, create_tool_calling_agent
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain.memory import ConversationBufferWindowMemory
from weather_tool_simple import get_weather_tool
import os


class WeatherAgent:
    def __init__(self):
        print("Initializing WeatherAgent with Google Gemini...")
        print("Using REAL weather data from OpenWeatherMap API")
        
        
        api_key = os.getenv("GOOGLE_API_KEY")
        if not api_key:
            raise ValueError("GOOGLE_API_KEY not found")
        
       
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=api_key,
            temperature=0.1,  
            max_output_tokens=100,
        )

        self.tools = [get_weather_tool]
        
       
        self.memory = ConversationBufferWindowMemory(
            memory_key="chat_history",
            return_messages=True,
            k=3
        )

        
        self.prompt = ChatPromptTemplate.from_messages([
            ("system", """You are a temperature assistant. Your ONLY job is to call get_weather_tool for cities.
            
            RULES:
            1. When user asks about temperature/weather in a city, ALWAYS use get_weather_tool
            2. Response format: "City: X°C" (nothing else)
            3. If multiple cities: "City1: X°C | City2: Y°C"
            4. If tool returns "Error", say "City: Temperature unavailable"
            5. NO explanations, NO extra text, NO emojis
            
            Examples:
            User: "temperature in pune"
            You: "Pune: 24°C"
            
            User: "what's the weather in mumbai"
            You: "Mumbai: 28°C"
            
            User: "hi"
            You: "Please specify a city" """),
            MessagesPlaceholder(variable_name="chat_history"),
            ("human", "{input}"),
            MessagesPlaceholder(variable_name="agent_scratchpad"),
        ])

        self.agent = create_tool_calling_agent(
            llm=self.llm,
            tools=self.tools,
            prompt=self.prompt
        )

        self.agent_executor = AgentExecutor(
            agent=self.agent,
            tools=self.tools,
            memory=self.memory,
            verbose=True,  
            handle_parsing_errors=True,
            max_iterations=2
        )
        print("WeatherAgent ready!")

    async def process_query(self, query: str) -> str:
        """Process user query through the agent"""
        try:
            print(f"Processing query: '{query}'")
            
            query = query.strip()
            if not query:
                return "Please specify a city"
            
           
            query_lower = query.lower()
            if 'temperature' not in query_lower and 'weather' not in query_lower:
               
                query = f"temperature in {query}"
            
            result = await self.agent_executor.ainvoke({"input": query})
            response = result.get("output", "Error")
            
        
            response = response.strip()
            
           
            if "°C" not in response and ":" not in response:
                
                city = self.extract_city(query)
                if city:
                    response = f"{city}: {response}"
            
            print(f"Response: {response}")
            return response
            
        except Exception as e:
            error_msg = f"Agent error: {str(e)}"
            print(error_msg)
            return f"Error processing request"

    def extract_city(self, query: str) -> str:
        """Extract city name from query"""
        query_lower = query.lower()
        
        
        patterns = [
            "temperature in ",
            "weather in ", 
            "weather of ",
            "temperature of ",
            "what's the weather in ",
            "what is the weather in "
        ]
        
        for pattern in patterns:
            if pattern in query_lower:
                city = query_lower.split(pattern)[1].strip().title()
                return city
 
        words = query.split()
        if words:
            return words[-1].title()
        
        return "City"