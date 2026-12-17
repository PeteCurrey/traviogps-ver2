
export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[]

export type Database = {
  
  "graphql_public": {
          Tables: {
            [_ in never]: never
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "graphql":
{ Args: { "extensions"?: Json,"operationName"?: string,"query"?: string,"variables"?: Json }; Returns: Json
                           }
          }
          Enums: {
            [_ in never]: never
          }
          CompositeTypes: {
            [_ in never]: never
          }
        },"public": {
          Tables: {
            "blog_posts": {
                  Row: {
                    "author_id": string | null,"category": string | null,"content": string | null,"created_at": string,"excerpt": string | null,"featured_image": string | null,"id": string,"is_published": boolean,"meta_description": string | null,"meta_title": string | null,"published_at": string | null,"slug": string,"tags": (string)[] | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_id"?: string | null,"category"?: string | null,"content"?: string | null,"created_at"?: string,"excerpt"?: string | null,"featured_image"?: string | null,"id"?: string,"is_published"?: boolean,"meta_description"?: string | null,"meta_title"?: string | null,"published_at"?: string | null,"slug": string,"tags"?: (string)[] | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "author_id"?: string | null,"category"?: string | null,"content"?: string | null,"created_at"?: string,"excerpt"?: string | null,"featured_image"?: string | null,"id"?: string,"is_published"?: boolean,"meta_description"?: string | null,"meta_title"?: string | null,"published_at"?: string | null,"slug"?: string,"tags"?: (string)[] | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"campaign_analytics": {
                  Row: {
                    "campaign_id": string | null,"created_at": string,"event_data": NonNullable<Json>,"event_type": string,"id": string,"lead_id": string | null,"recorded_at": string,"user_id": string | null,"visitor_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "campaign_id"?: string | null,"created_at"?: string,"event_data"?: NonNullable<Json>,"event_type": string,"id"?: string,"lead_id"?: string | null,"recorded_at"?: string,"user_id"?: string | null,"visitor_id"?: string | null
                  }
                  Update: {
                    "campaign_id"?: string | null,"created_at"?: string,"event_data"?: NonNullable<Json>,"event_type"?: string,"id"?: string,"lead_id"?: string | null,"recorded_at"?: string,"user_id"?: string | null,"visitor_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "campaign_analytics_campaign_id_fkey"
      columns: ["campaign_id"]
isOneToOne: false
      referencedRelation: "email_campaigns"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "campaign_analytics_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: false
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"competitor_logs": {
                  Row: {
                    "competitor_id": string,"created_at": string,"data": Json | null,"description": string | null,"id": string,"importance_score": number | null,"is_reviewed": boolean | null,"log_type": string,"reviewed_by": string | null,"title": string
                  }
                  ComputedFields: never
                  Insert: {
                    "competitor_id": string,"created_at"?: string,"data"?: Json | null,"description"?: string | null,"id"?: string,"importance_score"?: number | null,"is_reviewed"?: boolean | null,"log_type": string,"reviewed_by"?: string | null,"title": string
                  }
                  Update: {
                    "competitor_id"?: string,"created_at"?: string,"data"?: Json | null,"description"?: string | null,"id"?: string,"importance_score"?: number | null,"is_reviewed"?: boolean | null,"log_type"?: string,"reviewed_by"?: string | null,"title"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "competitor_logs_competitor_id_fkey"
      columns: ["competitor_id"]
isOneToOne: false
      referencedRelation: "competitors"
      referencedColumns: ["id"]
    }
                  ]
                },"competitors": {
                  Row: {
                    "created_at": string,"description": string | null,"id": string,"is_active": boolean | null,"last_checked_at": string | null,"logo_url": string | null,"monitoring_enabled": boolean | null,"name": string,"updated_at": string,"website_url": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"is_active"?: boolean | null,"last_checked_at"?: string | null,"logo_url"?: string | null,"monitoring_enabled"?: boolean | null,"name": string,"updated_at"?: string,"website_url"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"is_active"?: boolean | null,"last_checked_at"?: string | null,"logo_url"?: string | null,"monitoring_enabled"?: boolean | null,"name"?: string,"updated_at"?: string,"website_url"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"content_drafts": {
                  Row: {
                    "ai_model": string | null,"ai_prompt": string | null,"auto_publish": boolean | null,"content": string,"content_type": Database["public"]['Enums']["content_type"],"created_at": string,"created_by": string | null,"engagement_score": number | null,"id": string,"keywords": (string)[] | null,"meta_description": string | null,"published_at": string | null,"review_notes": string | null,"reviewed_by": string | null,"scheduled_for": string | null,"status": Database["public"]['Enums']["content_status"],"target_platform": string | null,"title": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "ai_model"?: string | null,"ai_prompt"?: string | null,"auto_publish"?: boolean | null,"content": string,"content_type": Database["public"]['Enums']["content_type"],"created_at"?: string,"created_by"?: string | null,"engagement_score"?: number | null,"id"?: string,"keywords"?: (string)[] | null,"meta_description"?: string | null,"published_at"?: string | null,"review_notes"?: string | null,"reviewed_by"?: string | null,"scheduled_for"?: string | null,"status"?: Database["public"]['Enums']["content_status"],"target_platform"?: string | null,"title": string,"updated_at"?: string
                  }
                  Update: {
                    "ai_model"?: string | null,"ai_prompt"?: string | null,"auto_publish"?: boolean | null,"content"?: string,"content_type"?: Database["public"]['Enums']["content_type"],"created_at"?: string,"created_by"?: string | null,"engagement_score"?: number | null,"id"?: string,"keywords"?: (string)[] | null,"meta_description"?: string | null,"published_at"?: string | null,"review_notes"?: string | null,"reviewed_by"?: string | null,"scheduled_for"?: string | null,"status"?: Database["public"]['Enums']["content_status"],"target_platform"?: string | null,"title"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"email_campaigns": {
                  Row: {
                    "audience_segment": string | null,"click_count": number | null,"content": string,"created_at": string,"created_by": string | null,"id": string,"name": string,"open_count": number | null,"preview_text": string | null,"recipient_count": number | null,"scheduled_for": string | null,"sent_at": string | null,"sent_count": number | null,"status": Database["public"]['Enums']["content_status"],"subject": string,"template": string | null,"unsubscribe_count": number | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "audience_segment"?: string | null,"click_count"?: number | null,"content": string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name": string,"open_count"?: number | null,"preview_text"?: string | null,"recipient_count"?: number | null,"scheduled_for"?: string | null,"sent_at"?: string | null,"sent_count"?: number | null,"status"?: Database["public"]['Enums']["content_status"],"subject": string,"template"?: string | null,"unsubscribe_count"?: number | null,"updated_at"?: string
                  }
                  Update: {
                    "audience_segment"?: string | null,"click_count"?: number | null,"content"?: string,"created_at"?: string,"created_by"?: string | null,"id"?: string,"name"?: string,"open_count"?: number | null,"preview_text"?: string | null,"recipient_count"?: number | null,"scheduled_for"?: string | null,"sent_at"?: string | null,"sent_count"?: number | null,"status"?: Database["public"]['Enums']["content_status"],"subject"?: string,"template"?: string | null,"unsubscribe_count"?: number | null,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"fitting_areas": {
                  Row: {
                    "booking_horizon_days": number,"created_at": string,"id": string,"is_active": boolean,"lead_time_days": number,"name": string,"notes": string | null,"postcode_prefixes": (string)[],"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "booking_horizon_days"?: number,"created_at"?: string,"id"?: string,"is_active"?: boolean,"lead_time_days"?: number,"name": string,"notes"?: string | null,"postcode_prefixes"?: (string)[],"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "booking_horizon_days"?: number,"created_at"?: string,"id"?: string,"is_active"?: boolean,"lead_time_days"?: number,"name"?: string,"notes"?: string | null,"postcode_prefixes"?: (string)[],"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"fitting_blackouts": {
                  Row: {
                    "area_id": string | null,"created_at": string,"id": string,"on_date": string,"reason": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "area_id"?: string | null,"created_at"?: string,"id"?: string,"on_date": string,"reason"?: string | null
                  }
                  Update: {
                    "area_id"?: string | null,"created_at"?: string,"id"?: string,"on_date"?: string,"reason"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "fitting_blackouts_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "fitting_areas"
      referencedColumns: ["id"]
    }
                  ]
                },"fitting_bookings": {
                  Row: {
                    "address": NonNullable<Json>,"area_id": string,"created_at": string,"customer_name": string | null,"email": string | null,"id": string,"notes": string | null,"on_date": string,"order_id": string | null,"phone": string | null,"postcode": string | null,"products": string | null,"status": string,"updated_at": string,"vehicle": NonNullable<Json>,"window_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "address"?: NonNullable<Json>,"area_id": string,"created_at"?: string,"customer_name"?: string | null,"email"?: string | null,"id"?: string,"notes"?: string | null,"on_date": string,"order_id"?: string | null,"phone"?: string | null,"postcode"?: string | null,"products"?: string | null,"status"?: string,"updated_at"?: string,"vehicle"?: NonNullable<Json>,"window_code": string
                  }
                  Update: {
                    "address"?: NonNullable<Json>,"area_id"?: string,"created_at"?: string,"customer_name"?: string | null,"email"?: string | null,"id"?: string,"notes"?: string | null,"on_date"?: string,"order_id"?: string | null,"phone"?: string | null,"postcode"?: string | null,"products"?: string | null,"status"?: string,"updated_at"?: string,"vehicle"?: NonNullable<Json>,"window_code"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fitting_bookings_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "fitting_areas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "fitting_bookings_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "store_orders"
      referencedColumns: ["id"]
    }
                  ]
                },"fitting_capacity_overrides": {
                  Row: {
                    "area_id": string,"created_at": string,"id": string,"on_date": string,"reason": string | null,"slots": number,"updated_at": string,"window_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area_id": string,"created_at"?: string,"id"?: string,"on_date": string,"reason"?: string | null,"slots": number,"updated_at"?: string,"window_code": string
                  }
                  Update: {
                    "area_id"?: string,"created_at"?: string,"id"?: string,"on_date"?: string,"reason"?: string | null,"slots"?: number,"updated_at"?: string,"window_code"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fitting_capacity_overrides_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "fitting_areas"
      referencedColumns: ["id"]
    }
                  ]
                },"fitting_capacity_rules": {
                  Row: {
                    "area_id": string,"created_at": string,"id": string,"slots": number,"updated_at": string,"weekday": number,"window_code": string
                  }
                  ComputedFields: never
                  Insert: {
                    "area_id": string,"created_at"?: string,"id"?: string,"slots"?: number,"updated_at"?: string,"weekday": number,"window_code": string
                  }
                  Update: {
                    "area_id"?: string,"created_at"?: string,"id"?: string,"slots"?: number,"updated_at"?: string,"weekday"?: number,"window_code"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "fitting_capacity_rules_area_id_fkey"
      columns: ["area_id"]
isOneToOne: false
      referencedRelation: "fitting_areas"
      referencedColumns: ["id"]
    }
                  ]
                },"lead_scores": {
                  Row: {
                    "calculated_at": string,"id": string,"last_activity_at": string | null,"lead_id": string,"score": number,"score_breakdown": NonNullable<Json>,"urgency_level": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "calculated_at"?: string,"id"?: string,"last_activity_at"?: string | null,"lead_id": string,"score"?: number,"score_breakdown"?: NonNullable<Json>,"urgency_level"?: string | null
                  }
                  Update: {
                    "calculated_at"?: string,"id"?: string,"last_activity_at"?: string | null,"lead_id"?: string,"score"?: number,"score_breakdown"?: NonNullable<Json>,"urgency_level"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "lead_scores_lead_id_fkey"
      columns: ["lead_id"]
isOneToOne: true
      referencedRelation: "leads"
      referencedColumns: ["id"]
    }
                  ]
                },"leads": {
                  Row: {
                    "assigned_to": string | null,"company_name": string | null,"contacted_at": string | null,"created_at": string,"current_provider": string | null,"email": string,"existing_tracker": string | null,"first_name": string,"fleet_size": string | null,"fleet_vehicle_types": (string)[] | null,"id": string,"industry": string | null,"keyless_entry": string | null,"last_name": string,"lead_type": Database["public"]['Enums']["lead_type"],"message": string | null,"notes": string | null,"overnight_storage": string | null,"phone": string | null,"preferred_contact_time": string | null,"products_interested": (string)[] | null,"source": string | null,"status": Database["public"]['Enums']["lead_status"],"updated_at": string,"vehicle_category": string | null,"vehicle_postcode": string | null,"vehicle_value_band": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "assigned_to"?: string | null,"company_name"?: string | null,"contacted_at"?: string | null,"created_at"?: string,"current_provider"?: string | null,"email": string,"existing_tracker"?: string | null,"first_name": string,"fleet_size"?: string | null,"fleet_vehicle_types"?: (string)[] | null,"id"?: string,"industry"?: string | null,"keyless_entry"?: string | null,"last_name": string,"lead_type"?: Database["public"]['Enums']["lead_type"],"message"?: string | null,"notes"?: string | null,"overnight_storage"?: string | null,"phone"?: string | null,"preferred_contact_time"?: string | null,"products_interested"?: (string)[] | null,"source"?: string | null,"status"?: Database["public"]['Enums']["lead_status"],"updated_at"?: string,"vehicle_category"?: string | null,"vehicle_postcode"?: string | null,"vehicle_value_band"?: string | null
                  }
                  Update: {
                    "assigned_to"?: string | null,"company_name"?: string | null,"contacted_at"?: string | null,"created_at"?: string,"current_provider"?: string | null,"email"?: string,"existing_tracker"?: string | null,"first_name"?: string,"fleet_size"?: string | null,"fleet_vehicle_types"?: (string)[] | null,"id"?: string,"industry"?: string | null,"keyless_entry"?: string | null,"last_name"?: string,"lead_type"?: Database["public"]['Enums']["lead_type"],"message"?: string | null,"notes"?: string | null,"overnight_storage"?: string | null,"phone"?: string | null,"preferred_contact_time"?: string | null,"products_interested"?: (string)[] | null,"source"?: string | null,"status"?: Database["public"]['Enums']["lead_status"],"updated_at"?: string,"vehicle_category"?: string | null,"vehicle_postcode"?: string | null,"vehicle_value_band"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"market_trends": {
                  Row: {
                    "action_notes": string | null,"action_taken": boolean | null,"ai_analysis": string | null,"area": string | null,"created_at": string,"data": Json | null,"description": string | null,"id": string,"impact_level": string | null,"is_actionable": boolean | null,"recorded_at": string,"source": string | null,"source_url": string | null,"title": string,"trend_type": string
                  }
                  ComputedFields: never
                  Insert: {
                    "action_notes"?: string | null,"action_taken"?: boolean | null,"ai_analysis"?: string | null,"area"?: string | null,"created_at"?: string,"data"?: Json | null,"description"?: string | null,"id"?: string,"impact_level"?: string | null,"is_actionable"?: boolean | null,"recorded_at"?: string,"source"?: string | null,"source_url"?: string | null,"title": string,"trend_type": string
                  }
                  Update: {
                    "action_notes"?: string | null,"action_taken"?: boolean | null,"ai_analysis"?: string | null,"area"?: string | null,"created_at"?: string,"data"?: Json | null,"description"?: string | null,"id"?: string,"impact_level"?: string | null,"is_actionable"?: boolean | null,"recorded_at"?: string,"source"?: string | null,"source_url"?: string | null,"title"?: string,"trend_type"?: string
                  }
                  Relationships: [
                    
                  ]
                },"marketing_notifications": {
                  Row: {
                    "created_at": string,"id": string,"is_dismissed": boolean | null,"is_read": boolean | null,"link": string | null,"message": string,"notification_type": Database["public"]['Enums']["notification_type"],"priority": Database["public"]['Enums']["notification_priority"],"related_id": string | null,"related_type": string | null,"title": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_dismissed"?: boolean | null,"is_read"?: boolean | null,"link"?: string | null,"message": string,"notification_type": Database["public"]['Enums']["notification_type"],"priority"?: Database["public"]['Enums']["notification_priority"],"related_id"?: string | null,"related_type"?: string | null,"title": string,"user_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_dismissed"?: boolean | null,"is_read"?: boolean | null,"link"?: string | null,"message"?: string,"notification_type"?: Database["public"]['Enums']["notification_type"],"priority"?: Database["public"]['Enums']["notification_priority"],"related_id"?: string | null,"related_type"?: string | null,"title"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"profiles": {
                  Row: {
                    "avatar_url": string | null,"bio": string | null,"created_at": string,"email": string | null,"full_name": string | null,"id": string,"job_title": string | null,"phone": string | null,"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string,"email"?: string | null,"full_name"?: string | null,"id"?: string,"job_title"?: string | null,"phone"?: string | null,"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "avatar_url"?: string | null,"bio"?: string | null,"created_at"?: string,"email"?: string | null,"full_name"?: string | null,"id"?: string,"job_title"?: string | null,"phone"?: string | null,"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"seo_analytics": {
                  Row: {
                    "click_through_rate": number | null,"clicks": number | null,"created_at": string,"current_rank": number | null,"data_source": string | null,"difficulty_score": number | null,"id": string,"impressions": number | null,"keyword": string | null,"page_url": string,"previous_rank": number | null,"recorded_at": string,"search_volume": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "click_through_rate"?: number | null,"clicks"?: number | null,"created_at"?: string,"current_rank"?: number | null,"data_source"?: string | null,"difficulty_score"?: number | null,"id"?: string,"impressions"?: number | null,"keyword"?: string | null,"page_url": string,"previous_rank"?: number | null,"recorded_at"?: string,"search_volume"?: number | null
                  }
                  Update: {
                    "click_through_rate"?: number | null,"clicks"?: number | null,"created_at"?: string,"current_rank"?: number | null,"data_source"?: string | null,"difficulty_score"?: number | null,"id"?: string,"impressions"?: number | null,"keyword"?: string | null,"page_url"?: string,"previous_rank"?: number | null,"recorded_at"?: string,"search_volume"?: number | null
                  }
                  Relationships: [
                    
                  ]
                },"site_settings": {
                  Row: {
                    "id": string,"key": string,"updated_at": string,"value": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "id"?: string,"key": string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Update: {
                    "id"?: string,"key"?: string,"updated_at"?: string,"value"?: NonNullable<Json>
                  }
                  Relationships: [
                    
                  ]
                },"social_posts": {
                  Row: {
                    "content": string,"created_at": string,"created_by": string | null,"engagement_data": Json | null,"external_post_id": string | null,"id": string,"media_urls": (string)[] | null,"platform": string,"published_at": string | null,"scheduled_for": string | null,"status": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "content": string,"created_at"?: string,"created_by"?: string | null,"engagement_data"?: Json | null,"external_post_id"?: string | null,"id"?: string,"media_urls"?: (string)[] | null,"platform": string,"published_at"?: string | null,"scheduled_for"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Update: {
                    "content"?: string,"created_at"?: string,"created_by"?: string | null,"engagement_data"?: Json | null,"external_post_id"?: string | null,"id"?: string,"media_urls"?: (string)[] | null,"platform"?: string,"published_at"?: string | null,"scheduled_for"?: string | null,"status"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"store_categories": {
                  Row: {
                    "created_at": string,"description": string | null,"display_order": number,"headline": string | null,"icon": string | null,"id": string,"image_url": string | null,"is_active": boolean,"is_featured": boolean,"name": string,"parent_id": string | null,"seo_description": string | null,"seo_title": string | null,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"display_order"?: number,"headline"?: string | null,"icon"?: string | null,"id"?: string,"image_url"?: string | null,"is_active"?: boolean,"is_featured"?: boolean,"name": string,"parent_id"?: string | null,"seo_description"?: string | null,"seo_title"?: string | null,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"display_order"?: number,"headline"?: string | null,"icon"?: string | null,"id"?: string,"image_url"?: string | null,"is_active"?: boolean,"is_featured"?: boolean,"name"?: string,"parent_id"?: string | null,"seo_description"?: string | null,"seo_title"?: string | null,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_categories_parent_id_fkey"
      columns: ["parent_id"]
isOneToOne: false
      referencedRelation: "store_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"store_discount_codes": {
                  Row: {
                    "code": string,"created_at": string,"description": string | null,"ends_at": string | null,"id": string,"is_active": boolean,"kind": string,"min_subtotal_pence": number,"starts_at": string | null,"times_used": number,"updated_at": string,"usage_limit": number | null,"value": number
                  }
                  ComputedFields: never
                  Insert: {
                    "code": string,"created_at"?: string,"description"?: string | null,"ends_at"?: string | null,"id"?: string,"is_active"?: boolean,"kind"?: string,"min_subtotal_pence"?: number,"starts_at"?: string | null,"times_used"?: number,"updated_at"?: string,"usage_limit"?: number | null,"value"?: number
                  }
                  Update: {
                    "code"?: string,"created_at"?: string,"description"?: string | null,"ends_at"?: string | null,"id"?: string,"is_active"?: boolean,"kind"?: string,"min_subtotal_pence"?: number,"starts_at"?: string | null,"times_used"?: number,"updated_at"?: string,"usage_limit"?: number | null,"value"?: number
                  }
                  Relationships: [
                    
                  ]
                },"store_inventory_movements": {
                  Row: {
                    "created_at": string,"created_by": string | null,"delta": number,"id": string,"note": string | null,"order_id": string | null,"product_id": string | null,"reason": string,"variant_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"created_by"?: string | null,"delta": number,"id"?: string,"note"?: string | null,"order_id"?: string | null,"product_id"?: string | null,"reason"?: string,"variant_id"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"created_by"?: string | null,"delta"?: number,"id"?: string,"note"?: string | null,"order_id"?: string | null,"product_id"?: string | null,"reason"?: string,"variant_id"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_inventory_movements_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "store_orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "store_inventory_movements_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "store_products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "store_inventory_movements_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "store_product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"store_order_items": {
                  Row: {
                    "created_at": string,"id": string,"image_url": string | null,"line_total_pence": number,"meta": NonNullable<Json>,"name": string,"order_id": string,"product_id": string | null,"quantity": number,"sku": string | null,"unit_price_pence": number,"variant_id": string | null,"variant_name": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"image_url"?: string | null,"line_total_pence"?: number,"meta"?: NonNullable<Json>,"name": string,"order_id": string,"product_id"?: string | null,"quantity"?: number,"sku"?: string | null,"unit_price_pence"?: number,"variant_id"?: string | null,"variant_name"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"image_url"?: string | null,"line_total_pence"?: number,"meta"?: NonNullable<Json>,"name"?: string,"order_id"?: string,"product_id"?: string | null,"quantity"?: number,"sku"?: string | null,"unit_price_pence"?: number,"variant_id"?: string | null,"variant_name"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_order_items_order_id_fkey"
      columns: ["order_id"]
isOneToOne: false
      referencedRelation: "store_orders"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "store_order_items_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "store_products"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "store_order_items_variant_id_fkey"
      columns: ["variant_id"]
isOneToOne: false
      referencedRelation: "store_product_variants"
      referencedColumns: ["id"]
    }
                  ]
                },"store_orders": {
                  Row: {
                    "billing_address": NonNullable<Json>,"carrier": string | null,"completed_at": string | null,"created_at": string,"currency": string,"customer_name": string,"customer_note": string | null,"discount_code": string | null,"discount_pence": number,"email": string,"fitting_area_id": string | null,"fitting_booking_id": string | null,"fitting_date": string | null,"fitting_preference": string | null,"fitting_window": string | null,"fulfilment_method": string,"id": string,"internal_note": string | null,"items_subtotal_pence": number,"order_number": string,"paid_at": string | null,"payment_method": string | null,"payment_reference": string | null,"payment_status": string,"phone": string | null,"placed_at": string,"shipped_at": string | null,"shipping_address": NonNullable<Json>,"shipping_pence": number,"status": string,"total_pence": number,"tracking_number": string | null,"updated_at": string,"user_id": string | null,"vat_pence": number,"vehicle_details": NonNullable<Json>
                  }
                  ComputedFields: never
                  Insert: {
                    "billing_address"?: NonNullable<Json>,"carrier"?: string | null,"completed_at"?: string | null,"created_at"?: string,"currency"?: string,"customer_name": string,"customer_note"?: string | null,"discount_code"?: string | null,"discount_pence"?: number,"email": string,"fitting_area_id"?: string | null,"fitting_booking_id"?: string | null,"fitting_date"?: string | null,"fitting_preference"?: string | null,"fitting_window"?: string | null,"fulfilment_method"?: string,"id"?: string,"internal_note"?: string | null,"items_subtotal_pence"?: number,"order_number": string,"paid_at"?: string | null,"payment_method"?: string | null,"payment_reference"?: string | null,"payment_status"?: string,"phone"?: string | null,"placed_at"?: string,"shipped_at"?: string | null,"shipping_address"?: NonNullable<Json>,"shipping_pence"?: number,"status"?: string,"total_pence"?: number,"tracking_number"?: string | null,"updated_at"?: string,"user_id"?: string | null,"vat_pence"?: number,"vehicle_details"?: NonNullable<Json>
                  }
                  Update: {
                    "billing_address"?: NonNullable<Json>,"carrier"?: string | null,"completed_at"?: string | null,"created_at"?: string,"currency"?: string,"customer_name"?: string,"customer_note"?: string | null,"discount_code"?: string | null,"discount_pence"?: number,"email"?: string,"fitting_area_id"?: string | null,"fitting_booking_id"?: string | null,"fitting_date"?: string | null,"fitting_preference"?: string | null,"fitting_window"?: string | null,"fulfilment_method"?: string,"id"?: string,"internal_note"?: string | null,"items_subtotal_pence"?: number,"order_number"?: string,"paid_at"?: string | null,"payment_method"?: string | null,"payment_reference"?: string | null,"payment_status"?: string,"phone"?: string | null,"placed_at"?: string,"shipped_at"?: string | null,"shipping_address"?: NonNullable<Json>,"shipping_pence"?: number,"status"?: string,"total_pence"?: number,"tracking_number"?: string | null,"updated_at"?: string,"user_id"?: string | null,"vat_pence"?: number,"vehicle_details"?: NonNullable<Json>
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_orders_fitting_area_id_fkey"
      columns: ["fitting_area_id"]
isOneToOne: false
      referencedRelation: "fitting_areas"
      referencedColumns: ["id"]
    },{
      foreignKeyName: "store_orders_fitting_booking_id_fkey"
      columns: ["fitting_booking_id"]
isOneToOne: false
      referencedRelation: "fitting_bookings"
      referencedColumns: ["id"]
    }
                  ]
                },"store_product_images": {
                  Row: {
                    "alt": string | null,"created_at": string,"display_order": number,"id": string,"is_primary": boolean,"product_id": string,"url": string
                  }
                  ComputedFields: never
                  Insert: {
                    "alt"?: string | null,"created_at"?: string,"display_order"?: number,"id"?: string,"is_primary"?: boolean,"product_id": string,"url": string
                  }
                  Update: {
                    "alt"?: string | null,"created_at"?: string,"display_order"?: number,"id"?: string,"is_primary"?: boolean,"product_id"?: string,"url"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_product_images_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "store_products"
      referencedColumns: ["id"]
    }
                  ]
                },"store_product_variants": {
                  Row: {
                    "compare_at_price_pence": number | null,"created_at": string,"display_order": number,"id": string,"is_active": boolean,"name": string,"option_label": string | null,"price_pence": number,"product_id": string,"sku": string | null,"stock_quantity": number,"track_inventory": boolean,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "compare_at_price_pence"?: number | null,"created_at"?: string,"display_order"?: number,"id"?: string,"is_active"?: boolean,"name": string,"option_label"?: string | null,"price_pence"?: number,"product_id": string,"sku"?: string | null,"stock_quantity"?: number,"track_inventory"?: boolean,"updated_at"?: string
                  }
                  Update: {
                    "compare_at_price_pence"?: number | null,"created_at"?: string,"display_order"?: number,"id"?: string,"is_active"?: boolean,"name"?: string,"option_label"?: string | null,"price_pence"?: number,"product_id"?: string,"sku"?: string | null,"stock_quantity"?: number,"track_inventory"?: boolean,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_product_variants_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "store_products"
      referencedColumns: ["id"]
    }
                  ]
                },"store_products": {
                  Row: {
                    "allow_backorder": boolean,"badge": string | null,"brand": string | null,"category_id": string | null,"compare_at_price_pence": number | null,"connectivity": (string)[],"cost_pence": number | null,"created_at": string,"description": string | null,"display_order": number,"features": NonNullable<Json>,"fitting_type": string | null,"id": string,"in_the_box": NonNullable<Json>,"installation_price_pence": number | null,"installation_required": boolean,"is_active": boolean,"is_featured": boolean,"is_new": boolean,"low_stock_threshold": number,"name": string,"price_pence": number,"rating": number | null,"review_count": number,"seo_description": string | null,"seo_title": string | null,"short_description": string | null,"sku": string | null,"slug": string,"specs": NonNullable<Json>,"stock_quantity": number,"subscription_interval": string | null,"subscription_price_pence": number | null,"subscription_required": boolean,"subtitle": string | null,"tags": (string)[],"thatcham_category": string | null,"track_inventory": boolean,"updated_at": string,"vehicle_types": (string)[],"weight_grams": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "allow_backorder"?: boolean,"badge"?: string | null,"brand"?: string | null,"category_id"?: string | null,"compare_at_price_pence"?: number | null,"connectivity"?: (string)[],"cost_pence"?: number | null,"created_at"?: string,"description"?: string | null,"display_order"?: number,"features"?: NonNullable<Json>,"fitting_type"?: string | null,"id"?: string,"in_the_box"?: NonNullable<Json>,"installation_price_pence"?: number | null,"installation_required"?: boolean,"is_active"?: boolean,"is_featured"?: boolean,"is_new"?: boolean,"low_stock_threshold"?: number,"name": string,"price_pence"?: number,"rating"?: number | null,"review_count"?: number,"seo_description"?: string | null,"seo_title"?: string | null,"short_description"?: string | null,"sku"?: string | null,"slug": string,"specs"?: NonNullable<Json>,"stock_quantity"?: number,"subscription_interval"?: string | null,"subscription_price_pence"?: number | null,"subscription_required"?: boolean,"subtitle"?: string | null,"tags"?: (string)[],"thatcham_category"?: string | null,"track_inventory"?: boolean,"updated_at"?: string,"vehicle_types"?: (string)[],"weight_grams"?: number | null
                  }
                  Update: {
                    "allow_backorder"?: boolean,"badge"?: string | null,"brand"?: string | null,"category_id"?: string | null,"compare_at_price_pence"?: number | null,"connectivity"?: (string)[],"cost_pence"?: number | null,"created_at"?: string,"description"?: string | null,"display_order"?: number,"features"?: NonNullable<Json>,"fitting_type"?: string | null,"id"?: string,"in_the_box"?: NonNullable<Json>,"installation_price_pence"?: number | null,"installation_required"?: boolean,"is_active"?: boolean,"is_featured"?: boolean,"is_new"?: boolean,"low_stock_threshold"?: number,"name"?: string,"price_pence"?: number,"rating"?: number | null,"review_count"?: number,"seo_description"?: string | null,"seo_title"?: string | null,"short_description"?: string | null,"sku"?: string | null,"slug"?: string,"specs"?: NonNullable<Json>,"stock_quantity"?: number,"subscription_interval"?: string | null,"subscription_price_pence"?: number | null,"subscription_required"?: boolean,"subtitle"?: string | null,"tags"?: (string)[],"thatcham_category"?: string | null,"track_inventory"?: boolean,"updated_at"?: string,"vehicle_types"?: (string)[],"weight_grams"?: number | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_products_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "store_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"store_reviews": {
                  Row: {
                    "author_name": string,"author_vehicle": string | null,"body": string | null,"created_at": string,"id": string,"is_published": boolean,"is_verified": boolean,"product_id": string,"rating": number,"title": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "author_name": string,"author_vehicle"?: string | null,"body"?: string | null,"created_at"?: string,"id"?: string,"is_published"?: boolean,"is_verified"?: boolean,"product_id": string,"rating"?: number,"title"?: string | null
                  }
                  Update: {
                    "author_name"?: string,"author_vehicle"?: string | null,"body"?: string | null,"created_at"?: string,"id"?: string,"is_published"?: boolean,"is_verified"?: boolean,"product_id"?: string,"rating"?: number,"title"?: string | null
                  }
                  Relationships: [
                    {
      foreignKeyName: "store_reviews_product_id_fkey"
      columns: ["product_id"]
isOneToOne: false
      referencedRelation: "store_products"
      referencedColumns: ["id"]
    }
                  ]
                },"store_settings": {
                  Row: {
                    "announcement": string | null,"currency": string,"express_shipping_pence": number,"free_shipping_threshold_pence": number,"id": boolean,"is_checkout_enabled": boolean,"standard_shipping_pence": number,"updated_at": string,"vat_rate": number
                  }
                  ComputedFields: never
                  Insert: {
                    "announcement"?: string | null,"currency"?: string,"express_shipping_pence"?: number,"free_shipping_threshold_pence"?: number,"id"?: boolean,"is_checkout_enabled"?: boolean,"standard_shipping_pence"?: number,"updated_at"?: string,"vat_rate"?: number
                  }
                  Update: {
                    "announcement"?: string | null,"currency"?: string,"express_shipping_pence"?: number,"free_shipping_threshold_pence"?: number,"id"?: boolean,"is_checkout_enabled"?: boolean,"standard_shipping_pence"?: number,"updated_at"?: string,"vat_rate"?: number
                  }
                  Relationships: [
                    
                  ]
                },"team_members": {
                  Row: {
                    "bio": string | null,"created_at": string,"display_order": number | null,"email": string | null,"full_name": string,"id": string,"image": string | null,"is_published": boolean,"job_title": string,"linkedin_url": string | null,"phone": string | null,"updated_at": string,"user_id": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "bio"?: string | null,"created_at"?: string,"display_order"?: number | null,"email"?: string | null,"full_name": string,"id"?: string,"image"?: string | null,"is_published"?: boolean,"job_title": string,"linkedin_url"?: string | null,"phone"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Update: {
                    "bio"?: string | null,"created_at"?: string,"display_order"?: number | null,"email"?: string | null,"full_name"?: string,"id"?: string,"image"?: string | null,"is_published"?: boolean,"job_title"?: string,"linkedin_url"?: string | null,"phone"?: string | null,"updated_at"?: string,"user_id"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"testimonials": {
                  Row: {
                    "author_image": string | null,"author_location": string | null,"author_name": string,"created_at": string,"display_order": number | null,"id": string,"is_featured": boolean,"is_published": boolean,"quote": string,"rating": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "author_image"?: string | null,"author_location"?: string | null,"author_name": string,"created_at"?: string,"display_order"?: number | null,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"quote": string,"rating"?: number,"updated_at"?: string
                  }
                  Update: {
                    "author_image"?: string | null,"author_location"?: string | null,"author_name"?: string,"created_at"?: string,"display_order"?: number | null,"id"?: string,"is_featured"?: boolean,"is_published"?: boolean,"quote"?: string,"rating"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"user_roles": {
                  Row: {
                    "created_at": string,"id": string,"role": Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"role"?: Database["public"]['Enums']["app_role"],"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"role"?: Database["public"]['Enums']["app_role"],"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"visitor_sessions": {
                  Row: {
                    "created_at": string,"device_type": string | null,"id": string,"pages_viewed": NonNullable<Json>,"referrer": string | null,"search_queries": NonNullable<Json>,"session_end": string | null,"session_start": string,"user_id": string | null,"utm_campaign": string | null,"utm_medium": string | null,"utm_source": string | null,"visitor_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"device_type"?: string | null,"id"?: string,"pages_viewed"?: NonNullable<Json>,"referrer"?: string | null,"search_queries"?: NonNullable<Json>,"session_end"?: string | null,"session_start"?: string,"user_id"?: string | null,"utm_campaign"?: string | null,"utm_medium"?: string | null,"utm_source"?: string | null,"visitor_id": string
                  }
                  Update: {
                    "created_at"?: string,"device_type"?: string | null,"id"?: string,"pages_viewed"?: NonNullable<Json>,"referrer"?: string | null,"search_queries"?: NonNullable<Json>,"session_end"?: string | null,"session_start"?: string,"user_id"?: string | null,"utm_campaign"?: string | null,"utm_medium"?: string | null,"utm_source"?: string | null,"visitor_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"website_analytics": {
                  Row: {
                    "avg_time_on_page": number | null,"bounce_rate": number | null,"conversions": number | null,"created_at": string,"date": string,"id": string,"leads_generated": number | null,"page_path": string,"page_title": string | null,"page_views": number | null,"unique_visitors": number | null,"visitors": number | null
                  }
                  ComputedFields: never
                  Insert: {
                    "avg_time_on_page"?: number | null,"bounce_rate"?: number | null,"conversions"?: number | null,"created_at"?: string,"date": string,"id"?: string,"leads_generated"?: number | null,"page_path": string,"page_title"?: string | null,"page_views"?: number | null,"unique_visitors"?: number | null,"visitors"?: number | null
                  }
                  Update: {
                    "avg_time_on_page"?: number | null,"bounce_rate"?: number | null,"conversions"?: number | null,"created_at"?: string,"date"?: string,"id"?: string,"leads_generated"?: number | null,"page_path"?: string,"page_title"?: string | null,"page_views"?: number | null,"unique_visitors"?: number | null,"visitors"?: number | null
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "book_fitting_slot":
{ Args: { "p_address": Json,"p_area_id": string,"p_customer_name": string,"p_date": string,"p_email": string,"p_notes": string,"p_order_id"?: string,"p_phone": string,"p_postcode": string,"p_products": string,"p_vehicle": Json,"p_window": string }; Returns: string
                           },
"fitting_availability":
{ Args: { "p_area_id": string,"p_from": string,"p_to": string }; Returns: {
              "on_date": string,"slots_free": number,"slots_total": number,"window_code": string
            }[]
                           },
"has_role":
{ Args: { "_role": Database["public"]['Enums']["app_role"],"_user_id": string }; Returns: boolean
                           },
"is_staff":
{ Args: { "_user_id": string }; Returns: boolean
                           },
"store_adjust_stock":
{ Args: { "p_delta": number,"p_note"?: string,"p_product_id": string,"p_reason"?: string,"p_variant_id": string }; Returns: Json
                           },
"store_lookup_order":
{ Args: { "p_email": string,"p_order_number": string }; Returns: Json
                           },
"store_place_order":
{ Args: { "p_payload": Json }; Returns: Json
                           },
"store_product_search_vector":
{ Args: { "p_brand": string,"p_name": string,"p_short_description": string,"p_subtitle": string,"p_tags": (string)[] }; Returns: unknown
                           },
"store_validate_discount":
{ Args: { "p_code": string,"p_subtotal_pence": number }; Returns: Json
                           }
          }
          Enums: {
            "app_role": "admin"|"agent"|"viewer","content_status": "draft"|"pending_review"|"approved"|"published"|"rejected"|"scheduled","content_type": "blog_post"|"social_facebook"|"social_instagram"|"social_twitter"|"social_linkedin"|"email_campaign","lead_status": "new"|"contacted"|"qualified"|"converted"|"closed","lead_type": "enquiry"|"quote"|"demo"|"general","notification_priority": "low"|"medium"|"high"|"urgent","notification_type": "competitor_change"|"market_trend"|"seo_alert"|"content_ready"|"system"
          }
          CompositeTypes: {
            [_ in never]: never
          }
        }
}

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
  ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
      Row: infer R
    }
    ? R
    : never
  : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Insert: infer I
    }
    ? I
    : never
  : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never
> = DefaultSchemaTableNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
  ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
      Update: infer U
    }
    ? U
    : never
  : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never
> = DefaultSchemaEnumNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
  ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
  : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never
> = PublicCompositeTypeNameOrOptions extends { schema: keyof DatabaseWithoutInternals }
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
  ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
  : never

export const Constants = {
  "graphql_public": {
          Enums: {
            
          }
        },"public": {
          Enums: {
            "app_role": ["admin", "agent", "viewer"],"content_status": ["draft", "pending_review", "approved", "published", "rejected", "scheduled"],"content_type": ["blog_post", "social_facebook", "social_instagram", "social_twitter", "social_linkedin", "email_campaign"],"lead_status": ["new", "contacted", "qualified", "converted", "closed"],"lead_type": ["enquiry", "quote", "demo", "general"],"notification_priority": ["low", "medium", "high", "urgent"],"notification_type": ["competitor_change", "market_trend", "seo_alert", "content_ready", "system"]
          }
        }
} as const
