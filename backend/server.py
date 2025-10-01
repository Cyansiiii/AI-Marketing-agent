from fastapi import FastAPI, APIRouter, HTTPException
from dotenv import load_dotenv
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
import os
import logging
from pathlib import Path
from pydantic import BaseModel, Field
from typing import List, Dict, Any
import uuid
import asyncio
import random
from datetime import datetime, timezone, timedelta
from emergentintegrations.llm.chat import LlmChat, UserMessage

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

# MongoDB connection
mongo_url = os.environ['MONGO_URL']
client = AsyncIOMotorClient(mongo_url)
db = client[os.environ['DB_NAME']]

# Create the main app without a prefix
app = FastAPI(title="AI Marketing Dashboard API")

# Create a router with the /api prefix
api_router = APIRouter(prefix="/api")

# Emergent LLM integration
EMERGENT_LLM_KEY = os.environ.get('EMERGENT_LLM_KEY')

# Define Models
class KPIMetrics(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    customer_retention_rate: float
    churn_rate: float
    total_revenue: float
    active_campaigns: int
    conversion_rate: float
    customer_lifetime_value: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CustomerSegment(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    segment_name: str
    customer_count: int
    revenue_contribution: float
    churn_probability: float
    avg_purchase_value: float
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class CampaignMetrics(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    campaign_name: str
    impressions: int
    clicks: int
    conversions: int
    spend: float
    roas: float  # Return on Ad Spend
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class AIInsight(BaseModel):
    id: str = Field(default_factory=lambda: str(uuid.uuid4()))
    insight_title: str
    insight_content: str
    priority: str  # high, medium, low
    category: str  # churn, revenue, campaign, customer
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

class RealtimeData(BaseModel):
    kpis: KPIMetrics
    segments: List[CustomerSegment]
    campaigns: List[CampaignMetrics]
    insights: List[AIInsight]
    timestamp: datetime = Field(default_factory=lambda: datetime.now(timezone.utc))

# Helper functions for data simulation
def generate_kpi_metrics():
    """Generate realistic KPI metrics with slight variations"""
    base_retention = 85.0
    base_churn = 15.0
    base_revenue = 125000.0
    base_campaigns = 12
    base_conversion = 3.2
    base_clv = 850.0
    
    return KPIMetrics(
        customer_retention_rate=round(base_retention + random.uniform(-5, 5), 2),
        churn_rate=round(base_churn + random.uniform(-3, 3), 2),
        total_revenue=round(base_revenue + random.uniform(-15000, 25000), 2),
        active_campaigns=base_campaigns + random.randint(-2, 4),
        conversion_rate=round(base_conversion + random.uniform(-0.8, 1.2), 2),
        customer_lifetime_value=round(base_clv + random.uniform(-150, 200), 2)
    )

def generate_customer_segments():
    """Generate customer segment data"""
    segments = [
        {
            "segment_name": "High-Value Customers",
            "customer_count": random.randint(450, 550),
            "revenue_contribution": round(random.uniform(45, 55), 1),
            "churn_probability": round(random.uniform(8, 15), 1),
            "avg_purchase_value": round(random.uniform(180, 220), 2)
        },
        {
            "segment_name": "At-Risk Customers",
            "customer_count": random.randint(280, 350),
            "revenue_contribution": round(random.uniform(20, 28), 1),
            "churn_probability": round(random.uniform(35, 50), 1),
            "avg_purchase_value": round(random.uniform(75, 95), 2)
        },
        {
            "segment_name": "New Customers",
            "customer_count": random.randint(150, 200),
            "revenue_contribution": round(random.uniform(15, 22), 1),
            "churn_probability": round(random.uniform(25, 35), 1),
            "avg_purchase_value": round(random.uniform(45, 75), 2)
        }
    ]
    
    return [CustomerSegment(**segment) for segment in segments]

def generate_campaign_metrics():
    """Generate campaign performance data"""
    campaigns = [
        {
            "campaign_name": "Holiday Sale 2024",
            "impressions": random.randint(45000, 65000),
            "clicks": random.randint(1200, 2000),
            "conversions": random.randint(80, 150),
            "spend": round(random.uniform(3500, 5500), 2),
            "roas": round(random.uniform(2.8, 4.2), 2)
        },
        {
            "campaign_name": "Product Launch",
            "impressions": random.randint(25000, 40000),
            "clicks": random.randint(800, 1500),
            "conversions": random.randint(45, 95),
            "spend": round(random.uniform(2200, 3800), 2),
            "roas": round(random.uniform(1.8, 3.5), 2)
        },
        {
            "campaign_name": "Retargeting Campaign",
            "impressions": random.randint(15000, 25000),
            "clicks": random.randint(600, 1000),
            "conversions": random.randint(35, 70),
            "spend": round(random.uniform(1500, 2500), 2),
            "roas": round(random.uniform(2.2, 3.8), 2)
        }
    ]
    
    return [CampaignMetrics(**campaign) for campaign in campaigns]

async def generate_ai_insights(kpis: KPIMetrics, segments: List[CustomerSegment], campaigns: List[CampaignMetrics]):
    """Generate AI-powered insights using Gemini"""
    try:
        # Initialize Gemini chat with faster model
        chat = LlmChat(
            api_key=EMERGENT_LLM_KEY,
            session_id="marketing-insights",
            system_message="You are a marketing analyst AI. Provide 2-3 brief actionable insights."
        ).with_model("gemini", "gemini-2.0-flash")
        
        # Prepare data for analysis
        data_summary = f"""
        Current KPIs:
        - Customer Retention: {kpis.customer_retention_rate}%
        - Churn Rate: {kpis.churn_rate}%
        - Total Revenue: ${kpis.total_revenue:,.2f}
        - Active Campaigns: {kpis.active_campaigns}
        - Conversion Rate: {kpis.conversion_rate}%
        - Customer Lifetime Value: ${kpis.customer_lifetime_value}
        
        Customer Segments:
        {'; '.join([f"{seg.segment_name}: {seg.customer_count} customers, {seg.churn_probability}% churn risk" for seg in segments])}
        
        Top Campaign Performance:
        {'; '.join([f"{camp.campaign_name}: {camp.roas}x ROAS, {camp.conversions} conversions" for camp in campaigns[:2]])}
        """
        
        user_message = UserMessage(
            text=f"Analyze this marketing data and provide 2-3 specific, actionable insights:\n\n{data_summary}"
        )
        
        # Add timeout for AI generation to prevent hanging
        try:
            response = await asyncio.wait_for(
                chat.send_message(user_message),
                timeout=10.0  # 10 second timeout for AI generation
            )
        except asyncio.TimeoutError:
            logger.warning("AI generation timed out, using fallback insights")
            # Return fallback insights immediately
            return [
                AIInsight(
                    insight_title="Churn Alert",
                    insight_content=f"Customer churn rate is at {kpis.churn_rate}%. Consider implementing retention campaigns for at-risk segments.",
                    priority="high",
                    category="churn"
                ),
                AIInsight(
                    insight_title="Revenue Opportunity",
                    insight_content=f"Current revenue of ${kpis.total_revenue:,.2f} shows potential for growth. Focus on high-value customer segments.",
                    priority="medium",
                    category="revenue"
                )
            ]
        
        # Parse response into insights
        insights_text = response.strip()
        insights = []
        
        # Split into individual insights (assuming numbered or bulleted format)
        lines = insights_text.split('\n')
        current_insight = ""
        insight_count = 0
        
        for line in lines:
            line = line.strip()
            if not line:
                continue
                
            # Check if this is a new insight (starts with number, bullet, etc.)
            if (line.startswith(('1.', '2.', '3.', '-', '•', '*')) or 
                ('churn' in line.lower() and insight_count == 0) or
                ('revenue' in line.lower() and insight_count == 1) or
                ('campaign' in line.lower() and insight_count == 2)):
                
                # Save previous insight if exists
                if current_insight and insight_count < 3:
                    category = "churn" if "churn" in current_insight.lower() else "revenue" if "revenue" in current_insight.lower() else "campaign"
                    priority = "high" if "critical" in current_insight.lower() or "urgent" in current_insight.lower() else "medium"
                    
                    insights.append(AIInsight(
                        insight_title=f"Insight {len(insights) + 1}",
                        insight_content=current_insight.strip(),
                        priority=priority,
                        category=category
                    ))
                
                current_insight = line
                insight_count += 1
            else:
                current_insight += " " + line
        
        # Add the last insight
        if current_insight and len(insights) < 3:
            category = "churn" if "churn" in current_insight.lower() else "revenue" if "revenue" in current_insight.lower() else "campaign"
            priority = "high" if "critical" in current_insight.lower() or "urgent" in current_insight.lower() else "medium"
            
            insights.append(AIInsight(
                insight_title=f"Insight {len(insights) + 1}",
                insight_content=current_insight.strip(),
                priority=priority,
                category=category
            ))
        
        return insights
        
    except Exception as e:
        logger.error(f"Error generating AI insights: {e}")
        # Return fallback insights
        return [
            AIInsight(
                insight_title="Churn Alert",
                insight_content=f"Customer churn rate is at {kpis.churn_rate}%. Consider implementing retention campaigns for at-risk segments.",
                priority="high",
                category="churn"
            ),
            AIInsight(
                insight_title="Revenue Opportunity",
                insight_content=f"Current revenue of ${kpis.total_revenue:,.2f} shows potential for growth. Focus on high-value customer segments.",
                priority="medium",
                category="revenue"
            )
        ]

# API Routes
@api_router.get("/")
async def root():
    return {"message": "AI Marketing Dashboard API", "version": "1.0.0"}

@api_router.get("/dashboard/realtime", response_model=RealtimeData)
async def get_realtime_dashboard():
    """Get real-time dashboard data with AI insights"""
    try:
        # Generate fresh metrics
        kpis = generate_kpi_metrics()
        segments = generate_customer_segments()
        campaigns = generate_campaign_metrics()
        
        # Generate AI insights
        insights = await generate_ai_insights(kpis, segments, campaigns)
        
        # Create realtime data object
        realtime_data = RealtimeData(
            kpis=kpis,
            segments=segments,
            campaigns=campaigns,
            insights=insights
        )
        
        # Store in database for historical tracking
        await db.dashboard_data.insert_one(realtime_data.dict())
        
        return realtime_data
        
    except Exception as e:
        logger.error(f"Error generating realtime dashboard data: {e}")
        raise HTTPException(status_code=500, detail="Error generating dashboard data")

@api_router.get("/dashboard/kpis", response_model=KPIMetrics)
async def get_kpis():
    """Get current KPI metrics"""
    return generate_kpi_metrics()

@api_router.get("/dashboard/segments", response_model=List[CustomerSegment])
async def get_customer_segments():
    """Get customer segmentation data"""
    return generate_customer_segments()

@api_router.get("/dashboard/campaigns", response_model=List[CampaignMetrics])
async def get_campaign_metrics():
    """Get campaign performance metrics"""
    return generate_campaign_metrics()

@api_router.get("/dashboard/insights", response_model=List[AIInsight])
async def get_ai_insights():
    """Get AI-generated marketing insights"""
    kpis = generate_kpi_metrics()
    segments = generate_customer_segments()
    campaigns = generate_campaign_metrics()
    
    return await generate_ai_insights(kpis, segments, campaigns)

@api_router.get("/dashboard/historical")
async def get_historical_data(limit: int = 24):
    """Get historical dashboard data"""
    try:
        cursor = db.dashboard_data.find().sort("timestamp", -1).limit(limit)
        data = await cursor.to_list(length=limit)
        return {"data": data, "count": len(data)}
    except Exception as e:
        logger.error(f"Error fetching historical data: {e}")
        return {"data": [], "count": 0}

# Include the router in the main app
app.include_router(api_router)

app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get('CORS_ORIGINS', '*').split(','),
    allow_methods=["*"],
    allow_headers=["*"],
)

@app.on_event("shutdown")
async def shutdown_db_client():
    client.close()

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8001)
