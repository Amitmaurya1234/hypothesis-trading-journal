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
    PostgrestVersion: "17.1"
  }
  graphql_public: {
    Tables: {
      [_ in never]: never
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      graphql: {
        Args: {
          extensions?: Json
          operationName?: string
          query?: string
          variables?: Json
        }
        Returns: Json
      }
    }
    Enums: {
      [_ in never]: never
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
  public: {
    Tables: {
      analysis_runs: {
        Row: {
          calculation_version: string
          created_at: string
          created_by: string | null
          dataset_fingerprint: string
          experiment_id: string
          filters: NonNullable<Json>
          id: string
          methodology: string
          metrics: NonNullable<Json>
          status: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          calculation_version?: string
          created_at?: string
          created_by?: string | null
          dataset_fingerprint: string
          experiment_id: string
          filters?: NonNullable<Json>
          id?: string
          methodology?: string
          metrics?: NonNullable<Json>
          status?: string
          workspace_id: string
        }
        Update: {
          calculation_version?: string
          created_at?: string
          created_by?: string | null
          dataset_fingerprint?: string
          experiment_id?: string
          filters?: NonNullable<Json>
          id?: string
          methodology?: string
          metrics?: NonNullable<Json>
          status?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "analysis_runs_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "experiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "analysis_runs_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      attachments: {
        Row: {
          bucket_id: string
          byte_size: number
          checksum: string | null
          created_at: string
          experiment_id: string | null
          hypothesis_version_id: string | null
          id: string
          mime_type: string
          object_path: string
          trade_id: string | null
          uploaded_by: string | null
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          bucket_id?: string
          byte_size: number
          checksum?: string | null
          created_at?: string
          experiment_id?: string | null
          hypothesis_version_id?: string | null
          id?: string
          mime_type: string
          object_path: string
          trade_id?: string | null
          uploaded_by?: string | null
          workspace_id: string
        }
        Update: {
          bucket_id?: string
          byte_size?: number
          checksum?: string | null
          created_at?: string
          experiment_id?: string | null
          hypothesis_version_id?: string | null
          id?: string
          mime_type?: string
          object_path?: string
          trade_id?: string | null
          uploaded_by?: string | null
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "attachments_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "experiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attachments_hypothesis_version_id_fkey"
            columns: ["hypothesis_version_id"]
            isOneToOne: false
            referencedRelation: "hypothesis_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attachments_trade_id_fkey"
            columns: ["trade_id"]
            isOneToOne: false
            referencedRelation: "trades"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "attachments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      audit_events: {
        Row: {
          action: string
          actor_id: string | null
          after_state: Json | null
          before_state: Json | null
          created_at: string
          entity_id: string
          entity_type: string
          id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          entity_id: string
          entity_type: string
          id?: string
          workspace_id: string
        }
        Update: {
          action?: string
          actor_id?: string | null
          after_state?: Json | null
          before_state?: Json | null
          created_at?: string
          entity_id?: string
          entity_type?: string
          id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "audit_events_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      dataset_import_issues: {
        Row: {
          errors: NonNullable<Json>
          id: string
          import_id: string
          raw_payload: NonNullable<Json>
          row_number: number
        }
        ComputedFields: never
        Insert: {
          errors?: NonNullable<Json>
          id?: string
          import_id: string
          raw_payload?: NonNullable<Json>
          row_number: number
        }
        Update: {
          errors?: NonNullable<Json>
          id?: string
          import_id?: string
          raw_payload?: NonNullable<Json>
          row_number?: number
        }
        Relationships: [
          {
            foreignKeyName: "dataset_import_issues_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "dataset_imports"
            referencedColumns: ["id"]
          },
        ]
      }
      dataset_imports: {
        Row: {
          accepted_rows: number
          checksum: string | null
          created_at: string
          created_by: string | null
          experiment_id: string
          file_path: string
          id: string
          rejected_rows: number
          source_mapping: NonNullable<Json>
          status: string
          total_rows: number
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          accepted_rows?: number
          checksum?: string | null
          created_at?: string
          created_by?: string | null
          experiment_id: string
          file_path: string
          id?: string
          rejected_rows?: number
          source_mapping?: NonNullable<Json>
          status?: string
          total_rows?: number
          workspace_id: string
        }
        Update: {
          accepted_rows?: number
          checksum?: string | null
          created_at?: string
          created_by?: string | null
          experiment_id?: string
          file_path?: string
          id?: string
          rejected_rows?: number
          source_mapping?: NonNullable<Json>
          status?: string
          total_rows?: number
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "dataset_imports_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "experiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "dataset_imports_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      evidence_reviews: {
        Row: {
          analysis_run_id: string
          checklist: NonNullable<Json>
          decided_at: string
          decided_by: string | null
          decision: string
          id: string
          rationale: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          analysis_run_id: string
          checklist?: NonNullable<Json>
          decided_at?: string
          decided_by?: string | null
          decision: string
          id?: string
          rationale: string
          workspace_id: string
        }
        Update: {
          analysis_run_id?: string
          checklist?: NonNullable<Json>
          decided_at?: string
          decided_by?: string | null
          decision?: string
          id?: string
          rationale?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "evidence_reviews_analysis_run_id_fkey"
            columns: ["analysis_run_id"]
            isOneToOne: false
            referencedRelation: "analysis_runs"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "evidence_reviews_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      experiment_protocol_versions: {
        Row: {
          cost_model: NonNullable<Json>
          created_at: string
          end_date: string
          exclusion_rules: string | null
          experiment_id: string
          hypothesis_version_id: string
          id: string
          inclusion_rules: string | null
          journal_form_version_id: string
          market: string
          slippage: string | null
          start_date: string
          status: string
          stopping_rule: string | null
          target_sample: number
          timeframe: string
          version_no: number
        }
        ComputedFields: never
        Insert: {
          cost_model?: NonNullable<Json>
          created_at?: string
          end_date: string
          exclusion_rules?: string | null
          experiment_id: string
          hypothesis_version_id: string
          id?: string
          inclusion_rules?: string | null
          journal_form_version_id: string
          market: string
          slippage?: string | null
          start_date: string
          status?: string
          stopping_rule?: string | null
          target_sample?: number
          timeframe: string
          version_no?: number
        }
        Update: {
          cost_model?: NonNullable<Json>
          created_at?: string
          end_date?: string
          exclusion_rules?: string | null
          experiment_id?: string
          hypothesis_version_id?: string
          id?: string
          inclusion_rules?: string | null
          journal_form_version_id?: string
          market?: string
          slippage?: string | null
          start_date?: string
          status?: string
          stopping_rule?: string | null
          target_sample?: number
          timeframe?: string
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "experiment_protocol_versions_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "experiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "experiment_protocol_versions_hypothesis_version_id_fkey"
            columns: ["hypothesis_version_id"]
            isOneToOne: false
            referencedRelation: "hypothesis_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "experiment_protocol_versions_journal_form_version_id_fkey"
            columns: ["journal_form_version_id"]
            isOneToOne: false
            referencedRelation: "journal_form_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      experiments: {
        Row: {
          completed_at: string | null
          created_at: string
          created_by: string | null
          hypothesis_id: string
          hypothesis_version_id: string
          id: string
          name: string
          started_at: string | null
          status: string
          test_type: Database["public"]["Enums"]["experiment_type"]
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          hypothesis_id: string
          hypothesis_version_id: string
          id?: string
          name: string
          started_at?: string | null
          status?: string
          test_type?: Database["public"]["Enums"]["experiment_type"]
          workspace_id: string
        }
        Update: {
          completed_at?: string | null
          created_at?: string
          created_by?: string | null
          hypothesis_id?: string
          hypothesis_version_id?: string
          id?: string
          name?: string
          started_at?: string | null
          status?: string
          test_type?: Database["public"]["Enums"]["experiment_type"]
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "experiments_hypothesis_id_fkey"
            columns: ["hypothesis_id"]
            isOneToOne: false
            referencedRelation: "hypotheses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "experiments_hypothesis_version_id_fkey"
            columns: ["hypothesis_version_id"]
            isOneToOne: false
            referencedRelation: "hypothesis_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "experiments_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      hypotheses: {
        Row: {
          archived_at: string | null
          created_at: string
          id: string
          owner_id: string | null
          status: Database["public"]["Enums"]["hypothesis_status"]
          title: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          id?: string
          owner_id?: string | null
          status?: Database["public"]["Enums"]["hypothesis_status"]
          title: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          id?: string
          owner_id?: string | null
          status?: Database["public"]["Enums"]["hypothesis_status"]
          title?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "hypotheses_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      hypothesis_versions: {
        Row: {
          condition: string
          created_at: string
          created_by: string | null
          entry_rules: string | null
          exclusions: string | null
          exit_rules: string | null
          expected_outcome: string
          hypothesis_id: string
          id: string
          instrument: string
          invalidation_rules: string | null
          market: string
          null_hypothesis: string
          risk_rules: string | null
          sample_plan: number
          session: string
          statement: string
          success_metric: string
          tags: string[] | null
          timeframe: string
          version_no: number
        }
        ComputedFields: never
        Insert: {
          condition: string
          created_at?: string
          created_by?: string | null
          entry_rules?: string | null
          exclusions?: string | null
          exit_rules?: string | null
          expected_outcome: string
          hypothesis_id: string
          id?: string
          instrument: string
          invalidation_rules?: string | null
          market: string
          null_hypothesis: string
          risk_rules?: string | null
          sample_plan?: number
          session: string
          statement: string
          success_metric: string
          tags?: string[] | null
          timeframe: string
          version_no?: number
        }
        Update: {
          condition?: string
          created_at?: string
          created_by?: string | null
          entry_rules?: string | null
          exclusions?: string | null
          exit_rules?: string | null
          expected_outcome?: string
          hypothesis_id?: string
          id?: string
          instrument?: string
          invalidation_rules?: string | null
          market?: string
          null_hypothesis?: string
          risk_rules?: string | null
          sample_plan?: number
          session?: string
          statement?: string
          success_metric?: string
          tags?: string[] | null
          timeframe?: string
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "hypothesis_versions_hypothesis_id_fkey"
            columns: ["hypothesis_id"]
            isOneToOne: false
            referencedRelation: "hypotheses"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_field_definitions: {
        Row: {
          calculation_expression: string | null
          config: NonNullable<Json>
          field_key: string
          field_type: string
          form_version_id: string
          id: string
          label: string
          required: boolean
          sort_order: number
          visibility_rule: Json | null
        }
        ComputedFields: never
        Insert: {
          calculation_expression?: string | null
          config?: NonNullable<Json>
          field_key: string
          field_type: string
          form_version_id: string
          id?: string
          label: string
          required?: boolean
          sort_order?: number
          visibility_rule?: Json | null
        }
        Update: {
          calculation_expression?: string | null
          config?: NonNullable<Json>
          field_key?: string
          field_type?: string
          form_version_id?: string
          id?: string
          label?: string
          required?: boolean
          sort_order?: number
          visibility_rule?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "journal_field_definitions_form_version_id_fkey"
            columns: ["form_version_id"]
            isOneToOne: false
            referencedRelation: "journal_form_versions"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_form_versions: {
        Row: {
          created_at: string
          created_by: string | null
          form_id: string
          id: string
          published_at: string | null
          schema_snapshot: NonNullable<Json>
          status: string
          version_no: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          form_id: string
          id?: string
          published_at?: string | null
          schema_snapshot?: NonNullable<Json>
          status?: string
          version_no?: number
        }
        Update: {
          created_at?: string
          created_by?: string | null
          form_id?: string
          id?: string
          published_at?: string | null
          schema_snapshot?: NonNullable<Json>
          status?: string
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "journal_form_versions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "journal_forms"
            referencedColumns: ["id"]
          },
        ]
      }
      journal_forms: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          scope: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          scope?: string
          workspace_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          scope?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "journal_forms_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_path: string | null
          created_at: string
          full_name: string | null
          onboarding_completed: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_path?: string | null
          created_at?: string
          full_name?: string | null
          onboarding_completed?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_path?: string | null
          created_at?: string
          full_name?: string | null
          onboarding_completed?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      segment_definitions: {
        Row: {
          created_at: string
          created_by: string | null
          experiment_id: string
          filter_definition: NonNullable<Json>
          id: string
          name: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          experiment_id: string
          filter_definition?: NonNullable<Json>
          id?: string
          name: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          experiment_id?: string
          filter_definition?: NonNullable<Json>
          id?: string
          name?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "segment_definitions_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "experiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "segment_definitions_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      strategies: {
        Row: {
          archived_at: string | null
          created_at: string
          created_by: string | null
          id: string
          name: string
          status: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          status?: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          archived_at?: string | null
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          status?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "strategies_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      strategy_versions: {
        Row: {
          created_at: string
          effective_at: string
          evidence_review_id: string | null
          id: string
          journal_form_version_id: string
          rules_json: NonNullable<Json>
          source_hypothesis_version_id: string
          status: string
          strategy_id: string
          version_no: number
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          effective_at?: string
          evidence_review_id?: string | null
          id?: string
          journal_form_version_id: string
          rules_json?: NonNullable<Json>
          source_hypothesis_version_id: string
          status?: string
          strategy_id: string
          version_no?: number
        }
        Update: {
          created_at?: string
          effective_at?: string
          evidence_review_id?: string | null
          id?: string
          journal_form_version_id?: string
          rules_json?: NonNullable<Json>
          source_hypothesis_version_id?: string
          status?: string
          strategy_id?: string
          version_no?: number
        }
        Relationships: [
          {
            foreignKeyName: "fk_strategy_evidence_review"
            columns: ["evidence_review_id"]
            isOneToOne: false
            referencedRelation: "evidence_reviews"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "strategy_versions_journal_form_version_id_fkey"
            columns: ["journal_form_version_id"]
            isOneToOne: false
            referencedRelation: "journal_form_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "strategy_versions_source_hypothesis_version_id_fkey"
            columns: ["source_hypothesis_version_id"]
            isOneToOne: false
            referencedRelation: "hypothesis_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "strategy_versions_strategy_id_fkey"
            columns: ["strategy_id"]
            isOneToOne: false
            referencedRelation: "strategies"
            referencedColumns: ["id"]
          },
        ]
      }
      trade_field_values: {
        Row: {
          field_definition_id: string
          form_version_id: string
          trade_id: string
          value: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          field_definition_id: string
          form_version_id: string
          trade_id: string
          value?: NonNullable<Json>
        }
        Update: {
          field_definition_id?: string
          form_version_id?: string
          trade_id?: string
          value?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "trade_field_values_field_definition_id_fkey"
            columns: ["field_definition_id"]
            isOneToOne: false
            referencedRelation: "journal_field_definitions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trade_field_values_form_version_id_fkey"
            columns: ["form_version_id"]
            isOneToOne: false
            referencedRelation: "journal_form_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trade_field_values_trade_id_fkey"
            columns: ["trade_id"]
            isOneToOne: false
            referencedRelation: "trades"
            referencedColumns: ["id"]
          },
        ]
      }
      trades: {
        Row: {
          costs: number
          created_at: string
          created_by: string | null
          entry_price: number
          exit_occurred_at: string | null
          exit_price: number
          experiment_id: string | null
          form_version_id: string
          id: string
          import_id: string | null
          mode: Database["public"]["Enums"]["trade_mode"]
          net_pnl: number | null
          notes: string | null
          occurred_at: string
          outcome: string
          post_trade_review: string | null
          quantity: number
          r_multiple: number | null
          side: string
          status: string
          stop_loss: number
          strategy_version_id: string | null
          symbol: string
          take_profit: number | null
          timeframe: string
          updated_at: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          costs?: number
          created_at?: string
          created_by?: string | null
          entry_price: number
          exit_occurred_at?: string | null
          exit_price: number
          experiment_id?: string | null
          form_version_id: string
          id?: string
          import_id?: string | null
          mode?: Database["public"]["Enums"]["trade_mode"]
          net_pnl?: number | null
          notes?: string | null
          occurred_at: string
          outcome: string
          post_trade_review?: string | null
          quantity: number
          r_multiple?: number | null
          side: string
          status?: string
          stop_loss: number
          strategy_version_id?: string | null
          symbol: string
          take_profit?: number | null
          timeframe: string
          updated_at?: string
          workspace_id: string
        }
        Update: {
          costs?: number
          created_at?: string
          created_by?: string | null
          entry_price?: number
          exit_occurred_at?: string | null
          exit_price?: number
          experiment_id?: string | null
          form_version_id?: string
          id?: string
          import_id?: string | null
          mode?: Database["public"]["Enums"]["trade_mode"]
          net_pnl?: number | null
          notes?: string | null
          occurred_at?: string
          outcome?: string
          post_trade_review?: string | null
          quantity?: number
          r_multiple?: number | null
          side?: string
          status?: string
          stop_loss?: number
          strategy_version_id?: string | null
          symbol?: string
          take_profit?: number | null
          timeframe?: string
          updated_at?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "trades_experiment_id_fkey"
            columns: ["experiment_id"]
            isOneToOne: false
            referencedRelation: "experiments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_form_version_id_fkey"
            columns: ["form_version_id"]
            isOneToOne: false
            referencedRelation: "journal_form_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_import_id_fkey"
            columns: ["import_id"]
            isOneToOne: false
            referencedRelation: "dataset_imports"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_strategy_version_id_fkey"
            columns: ["strategy_version_id"]
            isOneToOne: false
            referencedRelation: "strategy_versions"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "trades_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspace_members: {
        Row: {
          created_at: string
          id: string
          role: Database["public"]["Enums"]["workspace_role"]
          status: string
          user_id: string
          workspace_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          status?: string
          user_id: string
          workspace_id: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: Database["public"]["Enums"]["workspace_role"]
          status?: string
          user_id?: string
          workspace_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "workspace_members_workspace_id_fkey"
            columns: ["workspace_id"]
            isOneToOne: false
            referencedRelation: "workspaces"
            referencedColumns: ["id"]
          },
        ]
      }
      workspaces: {
        Row: {
          base_currency: string
          created_at: string
          created_by: string | null
          id: string
          name: string
          timezone: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_currency?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name: string
          timezone?: string
          updated_at?: string
        }
        Update: {
          base_currency?: string
          created_at?: string
          created_by?: string | null
          id?: string
          name?: string
          timezone?: string
          updated_at?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      create_workspace_for_current_user: {
        Args: { p_base_currency?: string; p_name: string; p_timezone?: string }
        Returns: string
      }
      current_workspace_id: {
        Args: Record<PropertyKey, never>
        Returns: string
      }
      is_workspace_member: {
        Args: { p_workspace_id: string }
        Returns: boolean
      }
      start_experiment: {
        Args: { p_experiment_id: string }
        Returns: undefined
      }
    }
    Enums: {
      experiment_type: "historical_backtest" | "paper_forward" | "live_forward"
      hypothesis_status:
        | "draft"
        | "ready_to_test"
        | "testing"
        | "evidence_review"
        | "supported"
        | "rejected"
        | "inconclusive"
        | "archived"
      trade_mode: "backtest" | "paper" | "live"
      workspace_role: "owner" | "admin" | "editor" | "viewer"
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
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
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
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
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  graphql_public: {
    Enums: {},
  },
  public: {
    Enums: {
      experiment_type: ["historical_backtest", "paper_forward", "live_forward"],
      hypothesis_status: [
        "draft",
        "ready_to_test",
        "testing",
        "evidence_review",
        "supported",
        "rejected",
        "inconclusive",
        "archived",
      ],
      trade_mode: ["backtest", "paper", "live"],
      workspace_role: ["owner", "admin", "editor", "viewer"],
    },
  },
} as const
