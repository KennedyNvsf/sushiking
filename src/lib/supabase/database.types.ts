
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
            "closures": {
                  Row: {
                    "created_at": string,"day": string,"reason": string | null
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"day": string,"reason"?: string | null
                  }
                  Update: {
                    "created_at"?: string,"day"?: string,"reason"?: string | null
                  }
                  Relationships: [
                    
                  ]
                },"contact_messages": {
                  Row: {
                    "archived_at": string | null,"consent_at": string,"created_at": string,"email": string | null,"event_date": string | null,"id": string,"message": string,"name": string,"party_size": number | null,"phone": string,"subject": Database["public"]['Enums']["contact_subject"]
                  }
                  ComputedFields: never
                  Insert: {
                    "archived_at"?: string | null,"consent_at": string,"created_at"?: string,"email"?: string | null,"event_date"?: string | null,"id"?: string,"message": string,"name": string,"party_size"?: number | null,"phone": string,"subject": Database["public"]['Enums']["contact_subject"]
                  }
                  Update: {
                    "archived_at"?: string | null,"consent_at"?: string,"created_at"?: string,"email"?: string | null,"event_date"?: string | null,"id"?: string,"message"?: string,"name"?: string,"party_size"?: number | null,"phone"?: string,"subject"?: Database["public"]['Enums']["contact_subject"]
                  }
                  Relationships: [
                    
                  ]
                },"menu_categories": {
                  Row: {
                    "created_at": string,"description": string | null,"id": string,"name": string,"position": number,"slug": string,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"name": string,"position": number,"slug": string,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"description"?: string | null,"id"?: string,"name"?: string,"position"?: number,"slug"?: string,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"menu_items": {
                  Row: {
                    "category_id": string,"created_at": string,"description": string | null,"id": string,"is_available": boolean,"name": string,"photo_path": string | null,"position": number,"price_cents": number | null,"type": Database["public"]['Enums']["menu_item_type"],"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "category_id": string,"created_at"?: string,"description"?: string | null,"id"?: string,"is_available"?: boolean,"name": string,"photo_path"?: string | null,"position": number,"price_cents"?: number | null,"type": Database["public"]['Enums']["menu_item_type"],"updated_at"?: string
                  }
                  Update: {
                    "category_id"?: string,"created_at"?: string,"description"?: string | null,"id"?: string,"is_available"?: boolean,"name"?: string,"photo_path"?: string | null,"position"?: number,"price_cents"?: number | null,"type"?: Database["public"]['Enums']["menu_item_type"],"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "menu_items_category_id_fkey"
      columns: ["category_id"]
isOneToOne: false
      referencedRelation: "menu_categories"
      referencedColumns: ["id"]
    }
                  ]
                },"rate_limits": {
                  Row: {
                    "count": number,"key": string,"window_start": string
                  }
                  ComputedFields: never
                  Insert: {
                    "count"?: number,"key": string,"window_start": string
                  }
                  Update: {
                    "count"?: number,"key"?: string,"window_start"?: string
                  }
                  Relationships: [
                    
                  ]
                },"reservations": {
                  Row: {
                    "anonymised_at": string | null,"arrival_at": string,"code": string,"consent_at": string | null,"created_at": string,"email": string | null,"guest_name": string | null,"id": string,"manage_token_hash": string | null,"notes": string | null,"party_size": number,"phone_e164": string | null,"source": Database["public"]['Enums']["reservation_source"],"status": Database["public"]['Enums']["reservation_status"],"table_id": string | null,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "anonymised_at"?: string | null,"arrival_at": string,"code": string,"consent_at"?: string | null,"created_at"?: string,"email"?: string | null,"guest_name"?: string | null,"id"?: string,"manage_token_hash"?: string | null,"notes"?: string | null,"party_size": number,"phone_e164"?: string | null,"source": Database["public"]['Enums']["reservation_source"],"status"?: Database["public"]['Enums']["reservation_status"],"table_id"?: string | null,"updated_at"?: string
                  }
                  Update: {
                    "anonymised_at"?: string | null,"arrival_at"?: string,"code"?: string,"consent_at"?: string | null,"created_at"?: string,"email"?: string | null,"guest_name"?: string | null,"id"?: string,"manage_token_hash"?: string | null,"notes"?: string | null,"party_size"?: number,"phone_e164"?: string | null,"source"?: Database["public"]['Enums']["reservation_source"],"status"?: Database["public"]['Enums']["reservation_status"],"table_id"?: string | null,"updated_at"?: string
                  }
                  Relationships: [
                    {
      foreignKeyName: "reservations_table_id_fkey"
      columns: ["table_id"]
isOneToOne: false
      referencedRelation: "tables"
      referencedColumns: ["id"]
    }
                  ]
                },"restaurant_settings": {
                  Row: {
                    "est_stay_min": number,"hold_window_min": number,"id": boolean,"max_party_online": number,"no_show_grace_min": number,"quase_cheio_max": number,"slot_interval_min": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "est_stay_min"?: number,"hold_window_min"?: number,"id"?: boolean,"max_party_online"?: number,"no_show_grace_min"?: number,"quase_cheio_max"?: number,"slot_interval_min"?: number,"updated_at"?: string
                  }
                  Update: {
                    "est_stay_min"?: number,"hold_window_min"?: number,"id"?: boolean,"max_party_online"?: number,"no_show_grace_min"?: number,"quase_cheio_max"?: number,"slot_interval_min"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                },"service_periods": {
                  Row: {
                    "closes_at": string,"last_arrival": string,"opens_at": string,"service": Database["public"]['Enums']["service"],"weekday": number
                  }
                  ComputedFields: never
                  Insert: {
                    "closes_at": string,"last_arrival": string,"opens_at": string,"service": Database["public"]['Enums']["service"],"weekday": number
                  }
                  Update: {
                    "closes_at"?: string,"last_arrival"?: string,"opens_at"?: string,"service"?: Database["public"]['Enums']["service"],"weekday"?: number
                  }
                  Relationships: [
                    
                  ]
                },"slot_availability": {
                  Row: {
                    "arrival_at": string,"party_size": number,"service": Database["public"]['Enums']["service"],"status": Database["public"]['Enums']["slot_status"],"tables_left": number
                  }
                  ComputedFields: never
                  Insert: {
                    "arrival_at": string,"party_size": number,"service": Database["public"]['Enums']["service"],"status": Database["public"]['Enums']["slot_status"],"tables_left": number
                  }
                  Update: {
                    "arrival_at"?: string,"party_size"?: number,"service"?: Database["public"]['Enums']["service"],"status"?: Database["public"]['Enums']["slot_status"],"tables_left"?: number
                  }
                  Relationships: [
                    
                  ]
                },"staff_profiles": {
                  Row: {
                    "created_at": string,"display_name": string,"role": Database["public"]['Enums']["staff_role"],"updated_at": string,"user_id": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"display_name": string,"role": Database["public"]['Enums']["staff_role"],"updated_at"?: string,"user_id": string
                  }
                  Update: {
                    "created_at"?: string,"display_name"?: string,"role"?: Database["public"]['Enums']["staff_role"],"updated_at"?: string,"user_id"?: string
                  }
                  Relationships: [
                    
                  ]
                },"tables": {
                  Row: {
                    "created_at": string,"id": string,"is_bookable": boolean,"label": string,"position": number,"seats": number,"updated_at": string
                  }
                  ComputedFields: never
                  Insert: {
                    "created_at"?: string,"id"?: string,"is_bookable"?: boolean,"label": string,"position": number,"seats": number,"updated_at"?: string
                  }
                  Update: {
                    "created_at"?: string,"id"?: string,"is_bookable"?: boolean,"label"?: string,"position"?: number,"seats"?: number,"updated_at"?: string
                  }
                  Relationships: [
                    
                  ]
                }
          }
          Views: {
            [_ in never]: never
          }
          Functions: {
            "cancel_reservation":
{ Args: { "p_token": string }; Returns: string
                           },
"create_reservation":
{ Args: { "p_arrival": string,"p_client_key": string,"p_consent": boolean,"p_email"?: string,"p_name": string,"p_notes"?: string,"p_party": number,"p_phone": string }; Returns: {
              "code": string,"manage_token": string,"reservation_id": string
            }[]
                           },
"custom_access_token_hook":
{ Args: { "event": Json }; Returns: Json
                           },
"reservation_by_token":
{ Args: { "p_token": string }; Returns: {
              "arrival_at": string,"cancellable": boolean,"code": string,"first_name": string,"party_size": number,"status": Database["public"]['Enums']["reservation_status"]
            }[]
                           },
"staff_cancel":
{ Args: { "p_reservation_id": string }; Returns: Database["public"]['Enums']["reservation_status"]
                           },
"staff_create_phone_booking":
{ Args: { "p_arrival": string,"p_name": string,"p_notes"?: string,"p_party": number,"p_phone": string }; Returns: {
              "code": string,"reservation_id": string
            }[]
                           },
"staff_mark_arrived":
{ Args: { "p_reservation_id": string }; Returns: Database["public"]['Enums']["reservation_status"]
                           },
"staff_mark_no_show":
{ Args: { "p_reservation_id": string }; Returns: Database["public"]['Enums']["reservation_status"]
                           },
"staff_slots":
{ Args: { "p_party": number }; Returns: {
              "arrival_at": string,"service": Database["public"]['Enums']["service"],"status": Database["public"]['Enums']["slot_status"],"tables_left": number
            }[]
                           },
"staff_undo":
{ Args: { "p_reservation_id": string }; Returns: Database["public"]['Enums']["reservation_status"]
                           },
"submit_contact_message":
{ Args: { "p_client_key": string,"p_consent": boolean,"p_email"?: string,"p_event_date"?: string,"p_message": string,"p_name": string,"p_party_size"?: number,"p_phone": string,"p_subject": Database["public"]['Enums']["contact_subject"] }; Returns: string
                           }
          }
          Enums: {
            "contact_subject": "grupo"|"evento"|"outro","menu_item_type": "incluido"|"extra"|"bebida","reservation_source": "web"|"staff"|"phone","reservation_status": "confirmed"|"seated"|"completed"|"cancelled"|"no_show","service": "almoco"|"jantar","slot_status": "livre"|"quase_cheio"|"esgotado","staff_role": "sala"|"gerente"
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
            "contact_subject": ["grupo", "evento", "outro"],"menu_item_type": ["incluido", "extra", "bebida"],"reservation_source": ["web", "staff", "phone"],"reservation_status": ["confirmed", "seated", "completed", "cancelled", "no_show"],"service": ["almoco", "jantar"],"slot_status": ["livre", "quase_cheio", "esgotado"],"staff_role": ["sala", "gerente"]
          }
        }
} as const
