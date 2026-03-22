export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      contracts: {
        Row: {
          created_at: string
          data_fin: string
          data_inicio: string
          estado: string
          fianza: number
          id: string
          identificador: string
          inquilino: string
          pdf_url: string | null
          property_id: string
          renda_mensual: number
        }
        Insert: {
          created_at?: string
          data_fin: string
          data_inicio: string
          estado: string
          fianza: number
          id?: string
          identificador: string
          inquilino: string
          pdf_url?: string | null
          property_id: string
          renda_mensual: number
        }
        Update: {
          created_at?: string
          data_fin?: string
          data_inicio?: string
          estado?: string
          fianza?: number
          id?: string
          identificador?: string
          inquilino?: string
          pdf_url?: string | null
          property_id?: string
          renda_mensual?: number
        }
        Relationships: [
          {
            foreignKeyName: "contracts_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      invoices: {
        Row: {
          categoria: string
          created_at: string
          data_emision: string
          data_vencemento: string
          id: string
          importe: number
          pagado: boolean
          pdf_url: string | null
          periodo_ano: number
          periodo_mes: number
          property_id: string
          provedor: string
        }
        Insert: {
          categoria: string
          created_at?: string
          data_emision: string
          data_vencemento: string
          id?: string
          importe: number
          pagado?: boolean
          pdf_url?: string | null
          periodo_ano: number
          periodo_mes: number
          property_id: string
          provedor: string
        }
        Update: {
          categoria?: string
          created_at?: string
          data_emision?: string
          data_vencemento?: string
          id?: string
          importe?: number
          pagado?: boolean
          pdf_url?: string | null
          periodo_ano?: number
          periodo_mes?: number
          property_id?: string
          provedor?: string
        }
        Relationships: [
          {
            foreignKeyName: "invoices_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      listings: {
        Row: {
          created_at: string
          data_publicacion: string | null
          estado: string
          id: string
          portal: string
          prezo_publicado: number
          property_id: string
          titulo: string
          url: string | null
          visitas: number
        }
        Insert: {
          created_at?: string
          data_publicacion?: string | null
          estado: string
          id?: string
          portal: string
          prezo_publicado: number
          property_id: string
          titulo: string
          url?: string | null
          visitas?: number
        }
        Update: {
          created_at?: string
          data_publicacion?: string | null
          estado?: string
          id?: string
          portal?: string
          prezo_publicado?: number
          property_id?: string
          titulo?: string
          url?: string | null
          visitas?: number
        }
        Relationships: [
          {
            foreignKeyName: "listings_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      monthly_register: {
        Row: {
          aluguer: number | null
          aluguer_pagado: boolean | null
          auga: number | null
          auga_pagado: boolean | null
          auga_repercutir: boolean | null
          comunidade: number | null
          comunidade_pagado: boolean | null
          comunidade_repercutir: boolean | null
          gas: number | null
          gas_pagado: boolean | null
          gas_repercutir: boolean | null
          hipoteca: number | null
          hipoteca_pagado: boolean | null
          hipoteca_repercutir: boolean | null
          ibi: number | null
          ibi_pagado: boolean | null
          ibi_repercutir: boolean | null
          id: string
          internet: number | null
          internet_pagado: boolean | null
          internet_repercutir: boolean | null
          luz: number | null
          luz_pagado: boolean | null
          luz_repercutir: boolean | null
          month: number
          outros: number | null
          outros_pagado: boolean | null
          outros_repercutir: boolean | null
          property_id: string
          seguro: number | null
          seguro_pagado: boolean | null
          seguro_repercutir: boolean | null
          updated_at: string | null
          year: number
        }
        Insert: {
          aluguer?: number | null
          aluguer_pagado?: boolean | null
          auga?: number | null
          auga_pagado?: boolean | null
          auga_repercutir?: boolean | null
          comunidade?: number | null
          comunidade_pagado?: boolean | null
          comunidade_repercutir?: boolean | null
          gas?: number | null
          gas_pagado?: boolean | null
          gas_repercutir?: boolean | null
          hipoteca?: number | null
          hipoteca_pagado?: boolean | null
          hipoteca_repercutir?: boolean | null
          ibi?: number | null
          ibi_pagado?: boolean | null
          ibi_repercutir?: boolean | null
          id?: string
          internet?: number | null
          internet_pagado?: boolean | null
          internet_repercutir?: boolean | null
          luz?: number | null
          luz_pagado?: boolean | null
          luz_repercutir?: boolean | null
          month: number
          outros?: number | null
          outros_pagado?: boolean | null
          outros_repercutir?: boolean | null
          property_id: string
          seguro?: number | null
          seguro_pagado?: boolean | null
          seguro_repercutir?: boolean | null
          updated_at?: string | null
          year: number
        }
        Update: {
          aluguer?: number | null
          aluguer_pagado?: boolean | null
          auga?: number | null
          auga_pagado?: boolean | null
          auga_repercutir?: boolean | null
          comunidade?: number | null
          comunidade_pagado?: boolean | null
          comunidade_repercutir?: boolean | null
          gas?: number | null
          gas_pagado?: boolean | null
          gas_repercutir?: boolean | null
          hipoteca?: number | null
          hipoteca_pagado?: boolean | null
          hipoteca_repercutir?: boolean | null
          ibi?: number | null
          ibi_pagado?: boolean | null
          ibi_repercutir?: boolean | null
          id?: string
          internet?: number | null
          internet_pagado?: boolean | null
          internet_repercutir?: boolean | null
          luz?: number | null
          luz_pagado?: boolean | null
          luz_repercutir?: boolean | null
          month?: number
          outros?: number | null
          outros_pagado?: boolean | null
          outros_repercutir?: boolean | null
          property_id?: string
          seguro?: number | null
          seguro_pagado?: boolean | null
          seguro_repercutir?: boolean | null
          updated_at?: string | null
          year?: number
        }
        Relationships: [
          {
            foreignKeyName: "monthly_register_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      mortgages: {
        Row: {
          capital_inicial: number
          capital_vivo: number
          cota_mensual: number
          created_at: string
          data_apertura: string | null
          data_fin: string
          entidade: string
          id: string
          property_id: string
          tipo_interese: number
        }
        Insert: {
          capital_inicial: number
          capital_vivo: number
          cota_mensual: number
          created_at?: string
          data_apertura?: string | null
          data_fin: string
          entidade: string
          id?: string
          property_id: string
          tipo_interese: number
        }
        Update: {
          capital_inicial?: number
          capital_vivo?: number
          cota_mensual?: number
          created_at?: string
          data_apertura?: string | null
          data_fin?: string
          entidade?: string
          id?: string
          property_id?: string
          tipo_interese?: number
        }
        Relationships: [
          {
            foreignKeyName: "mortgages_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      properties: {
        Row: {
          activo: boolean
          created_at: string
          enderezo: string
          id: string
          nome: string
          owner_id: string | null
          renda_mensual_estimada: number
        }
        Insert: {
          activo?: boolean
          created_at?: string
          enderezo: string
          id?: string
          nome: string
          owner_id?: string | null
          renda_mensual_estimada?: number
        }
        Update: {
          activo?: boolean
          created_at?: string
          enderezo?: string
          id?: string
          nome?: string
          owner_id?: string | null
          renda_mensual_estimada?: number
        }
        Relationships: []
      }
      transactions: {
        Row: {
          ano: number
          categoria: string
          created_at: string
          data: string
          id: string
          importe: number
          mes: number
          notas: string | null
          pagado: boolean
          property_id: string
          tipo: string
          xustificante_url: string | null
        }
        Insert: {
          ano: number
          categoria: string
          created_at?: string
          data: string
          id?: string
          importe: number
          mes: number
          notas?: string | null
          pagado?: boolean
          property_id: string
          tipo: string
          xustificante_url?: string | null
        }
        Update: {
          ano?: number
          categoria?: string
          created_at?: string
          data?: string
          id?: string
          importe?: number
          mes?: number
          notas?: string | null
          pagado?: boolean
          property_id?: string
          tipo?: string
          xustificante_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      v_annual_summary: {
        Row: {
          ano: number | null
          beneficio: number | null
          gastos: number | null
          ingresos: number | null
          property_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
      v_monthly_summary: {
        Row: {
          ano: number | null
          beneficio: number | null
          gastos: number | null
          ingresos: number | null
          mes: number | null
          property_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "transactions_property_id_fkey"
            columns: ["property_id"]
            isOneToOne: false
            referencedRelation: "properties"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      add_amount_to_concept: {
        Args: {
          p_amount: number
          p_concept: string
          p_month: number
          p_paid?: boolean
          p_property_id: string
          p_year: number
        }
        Returns: undefined
      }
      ensure_monthly_register: {
        Args: { p_month: number; p_property_id: string; p_year: number }
        Returns: string
      }
      insert_monthly_transactions_2025: { Args: never; Returns: undefined }
      remove_amount_from_concept: {
        Args: {
          p_amount: number
          p_concept: string
          p_month: number
          p_property_id: string
          p_reset_paid?: boolean
          p_year: number
        }
        Returns: undefined
      }
      revert_invoice: { Args: { p_invoice_id: string }; Returns: Json }
      user_owns_property: { Args: { p_property_id: string }; Returns: boolean }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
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
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {},
  },
} as const
