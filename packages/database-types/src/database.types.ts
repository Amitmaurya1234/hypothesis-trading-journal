export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

type Never = never;

export type Database = {
  public: {
    Tables: {
      profiles: {
        Row: {
          user_id: string;
          full_name: string | null;
          avatar_path: string | null;
          onboarding_completed: boolean;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          user_id: string;
          full_name?: string | null;
          avatar_path?: string | null;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          user_id?: string;
          full_name?: string | null;
          avatar_path?: string | null;
          onboarding_completed?: boolean;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      workspaces: {
        Row: {
          id: string;
          name: string;
          timezone: string;
          base_currency: string;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          name: string;
          timezone?: string;
          base_currency?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['workspaces']['Row']>;
        Relationships: [];
      };
      workspace_members: {
        Row: {
          id: string;
          workspace_id: string;
          user_id: string;
          role: Database['public']['Enums']['workspace_role'];
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          user_id: string;
          role?: Database['public']['Enums']['workspace_role'];
          status?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['workspace_members']['Row']>;
        Relationships: [];
      };
      hypotheses: {
        Row: {
          id: string;
          workspace_id: string;
          title: string;
          status: Database['public']['Enums']['hypothesis_status'];
          owner_id: string | null;
          archived_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          title: string;
          status?: Database['public']['Enums']['hypothesis_status'];
          owner_id?: string | null;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['hypotheses']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'hypothesis_versions_hypothesis_id_fkey';
            columns: ['id'];
            isOneToOne: false;
            referencedRelation: 'hypothesis_versions';
            referencedColumns: ['hypothesis_id'];
          },
        ];
      };
      hypothesis_versions: {
        Row: {
          id: string;
          hypothesis_id: string;
          version_no: number;
          statement: string;
          market: string;
          instrument: string;
          session: string;
          timeframe: string;
          condition: string;
          expected_outcome: string;
          null_hypothesis: string;
          entry_rules: string | null;
          exit_rules: string | null;
          risk_rules: string | null;
          invalidation_rules: string;
          exclusions: string | null;
          success_metric: string;
          sample_plan: number;
          tags: string[];
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          hypothesis_id: string;
          version_no?: number;
          statement: string;
          market: string;
          instrument: string;
          session: string;
          timeframe: string;
          condition: string;
          expected_outcome: string;
          null_hypothesis: string;
          entry_rules?: string | null;
          exit_rules?: string | null;
          risk_rules?: string | null;
          invalidation_rules: string;
          exclusions?: string | null;
          success_metric: string;
          sample_plan?: number;
          tags?: string[];
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['hypothesis_versions']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'hypothesis_versions_hypothesis_id_fkey';
            columns: ['hypothesis_id'];
            isOneToOne: false;
            referencedRelation: 'hypotheses';
            referencedColumns: ['id'];
          },
        ];
      };
      journal_forms: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          scope: string;
          archived_at: string | null;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          name: string;
          scope?: string;
          archived_at?: string | null;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['journal_forms']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'journal_form_versions_form_id_fkey';
            columns: ['id'];
            isOneToOne: false;
            referencedRelation: 'journal_form_versions';
            referencedColumns: ['form_id'];
          },
        ];
      };
      journal_form_versions: {
        Row: {
          id: string;
          form_id: string;
          version_no: number;
          status: string;
          schema_snapshot: Json;
          created_by: string | null;
          published_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          form_id: string;
          version_no?: number;
          status?: string;
          schema_snapshot?: Json;
          created_by?: string | null;
          published_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['journal_form_versions']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'journal_form_versions_form_id_fkey';
            columns: ['form_id'];
            isOneToOne: false;
            referencedRelation: 'journal_forms';
            referencedColumns: ['id'];
          },
        ];
      };
      journal_field_definitions: {
        Row: {
          id: string;
          form_version_id: string;
          field_key: string;
          label: string;
          field_type: string;
          required: boolean;
          sort_order: number;
          config: Json;
          visibility_rule: Json | null;
          calculation_expression: string | null;
        };
        Insert: {
          id?: string;
          form_version_id: string;
          field_key: string;
          label: string;
          field_type: string;
          required?: boolean;
          sort_order?: number;
          config?: Json;
          visibility_rule?: Json | null;
          calculation_expression?: string | null;
        };
        Update: Partial<Database['public']['Tables']['journal_field_definitions']['Row']>;
        Relationships: [];
      };
      experiments: {
        Row: {
          id: string;
          workspace_id: string;
          hypothesis_id: string;
          hypothesis_version_id: string;
          name: string;
          test_type: Database['public']['Enums']['experiment_type'];
          status: string;
          created_by: string | null;
          started_at: string | null;
          completed_at: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          hypothesis_id: string;
          hypothesis_version_id: string;
          name: string;
          test_type?: Database['public']['Enums']['experiment_type'];
          status?: string;
          created_by?: string | null;
          started_at?: string | null;
          completed_at?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['experiments']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'experiments_hypothesis_id_fkey';
            columns: ['hypothesis_id'];
            isOneToOne: false;
            referencedRelation: 'hypotheses';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'experiments_hypothesis_version_id_fkey';
            columns: ['hypothesis_version_id'];
            isOneToOne: false;
            referencedRelation: 'hypothesis_versions';
            referencedColumns: ['id'];
          },
        ];
      };
      experiment_protocol_versions: {
        Row: {
          id: string;
          experiment_id: string;
          version_no: number;
          hypothesis_version_id: string;
          journal_form_version_id: string;
          market: string;
          timeframe: string;
          start_date: string;
          end_date: string;
          inclusion_rules: string | null;
          exclusion_rules: string | null;
          cost_model: Json;
          slippage: string | null;
          target_sample: number;
          stopping_rule: string | null;
          status: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          experiment_id: string;
          version_no?: number;
          hypothesis_version_id: string;
          journal_form_version_id: string;
          market: string;
          timeframe: string;
          start_date: string;
          end_date: string;
          inclusion_rules?: string | null;
          exclusion_rules?: string | null;
          cost_model?: Json;
          slippage?: string | null;
          target_sample?: number;
          stopping_rule?: string | null;
          status?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['experiment_protocol_versions']['Row']>;
        Relationships: [];
      };
      dataset_imports: {
        Row: {
          id: string;
          workspace_id: string;
          experiment_id: string;
          file_path: string;
          source_mapping: Json;
          checksum: string | null;
          total_rows: number;
          accepted_rows: number;
          rejected_rows: number;
          status: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          experiment_id: string;
          file_path: string;
          source_mapping?: Json;
          checksum?: string | null;
          total_rows?: number;
          accepted_rows?: number;
          rejected_rows?: number;
          status?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['dataset_imports']['Row']>;
        Relationships: [];
      };
      dataset_import_issues: {
        Row: {
          id: string;
          import_id: string;
          row_number: number;
          raw_payload: Json;
          errors: Json;
        };
        Insert: {
          id?: string;
          import_id: string;
          row_number: number;
          raw_payload?: Json;
          errors?: Json;
        };
        Update: Partial<Database['public']['Tables']['dataset_import_issues']['Row']>;
        Relationships: [];
      };
      strategies: {
        Row: {
          id: string;
          workspace_id: string;
          name: string;
          status: string;
          created_by: string | null;
          archived_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          name: string;
          status?: string;
          created_by?: string | null;
          archived_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['strategies']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'strategy_versions_strategy_id_fkey';
            columns: ['id'];
            isOneToOne: false;
            referencedRelation: 'strategy_versions';
            referencedColumns: ['strategy_id'];
          },
        ];
      };
      strategy_versions: {
        Row: {
          id: string;
          strategy_id: string;
          version_no: number;
          source_hypothesis_version_id: string;
          evidence_review_id: string | null;
          rules_json: Json;
          journal_form_version_id: string;
          status: string;
          effective_at: string;
          created_at: string;
        };
        Insert: {
          id?: string;
          strategy_id: string;
          version_no?: number;
          source_hypothesis_version_id: string;
          evidence_review_id?: string | null;
          rules_json?: Json;
          journal_form_version_id: string;
          status?: string;
          effective_at?: string;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['strategy_versions']['Row']>;
        Relationships: [
          {
            foreignKeyName: 'strategy_versions_strategy_id_fkey';
            columns: ['strategy_id'];
            isOneToOne: false;
            referencedRelation: 'strategies';
            referencedColumns: ['id'];
          },
        ];
      };
      trades: {
        Row: {
          id: string;
          workspace_id: string;
          mode: Database['public']['Enums']['trade_mode'];
          experiment_id: string | null;
          strategy_version_id: string | null;
          form_version_id: string;
          import_id: string | null;
          symbol: string;
          timeframe: string;
          side: string;
          occurred_at: string;
          exit_occurred_at: string | null;
          entry_price: number;
          exit_price: number;
          stop_loss: number;
          take_profit: number | null;
          quantity: number;
          costs: number;
          outcome: string;
          r_multiple: number | null;
          net_pnl: number | null;
          notes: string | null;
          post_trade_review: string | null;
          status: string;
          created_by: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          mode?: Database['public']['Enums']['trade_mode'];
          experiment_id?: string | null;
          strategy_version_id?: string | null;
          form_version_id: string;
          import_id?: string | null;
          symbol: string;
          timeframe: string;
          side: string;
          occurred_at: string;
          exit_occurred_at?: string | null;
          entry_price: number;
          exit_price: number;
          stop_loss: number;
          take_profit?: number | null;
          quantity: number;
          costs?: number;
          outcome?: string;
          r_multiple?: number | null;
          net_pnl?: number | null;
          notes?: string | null;
          post_trade_review?: string | null;
          status?: string;
          created_by?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: Partial<Database['public']['Tables']['trades']['Row']>;
        Relationships: [];
      };
      trade_field_values: {
        Row: {
          trade_id: string;
          field_definition_id: string;
          form_version_id: string;
          value: Json;
        };
        Insert: {
          trade_id: string;
          field_definition_id: string;
          form_version_id: string;
          value?: Json;
        };
        Update: Partial<Database['public']['Tables']['trade_field_values']['Row']>;
        Relationships: [];
      };
      attachments: {
        Row: {
          id: string;
          workspace_id: string;
          trade_id: string | null;
          hypothesis_version_id: string | null;
          experiment_id: string | null;
          bucket_id: string;
          object_path: string;
          mime_type: string;
          byte_size: number;
          checksum: string | null;
          uploaded_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          trade_id?: string | null;
          hypothesis_version_id?: string | null;
          experiment_id?: string | null;
          bucket_id?: string;
          object_path: string;
          mime_type: string;
          byte_size: number;
          checksum?: string | null;
          uploaded_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['attachments']['Row']>;
        Relationships: [];
      };
      analysis_runs: {
        Row: {
          id: string;
          workspace_id: string;
          experiment_id: string;
          dataset_fingerprint: string;
          filters: Json;
          metrics: Json;
          methodology: string;
          calculation_version: string;
          status: string;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          experiment_id: string;
          dataset_fingerprint: string;
          filters?: Json;
          metrics?: Json;
          methodology?: string;
          calculation_version?: string;
          status?: string;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['analysis_runs']['Row']>;
        Relationships: [];
      };
      segment_definitions: {
        Row: {
          id: string;
          workspace_id: string;
          experiment_id: string;
          name: string;
          filter_definition: Json;
          created_by: string | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          experiment_id: string;
          name: string;
          filter_definition?: Json;
          created_by?: string | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['segment_definitions']['Row']>;
        Relationships: [];
      };
      evidence_reviews: {
        Row: {
          id: string;
          workspace_id: string;
          analysis_run_id: string;
          checklist: Json;
          decision: string;
          rationale: string;
          decided_by: string | null;
          decided_at: string;
        };
        Insert: {
          id?: string;
          workspace_id?: string;
          analysis_run_id: string;
          checklist?: Json;
          decision: string;
          rationale: string;
          decided_by?: string | null;
          decided_at?: string;
        };
        Update: Partial<Database['public']['Tables']['evidence_reviews']['Row']>;
        Relationships: [];
      };
      audit_events: {
        Row: {
          id: string;
          workspace_id: string;
          actor_id: string | null;
          entity_type: string;
          entity_id: string;
          action: string;
          before_state: Json | null;
          after_state: Json | null;
          created_at: string;
        };
        Insert: {
          id?: string;
          workspace_id: string;
          actor_id?: string | null;
          entity_type: string;
          entity_id: string;
          action: string;
          before_state?: Json | null;
          after_state?: Json | null;
          created_at?: string;
        };
        Update: Partial<Database['public']['Tables']['audit_events']['Row']>;
        Relationships: [];
      };
    };
    Views: {
      [_ in Never]: never;
    };
    Functions: {
      is_workspace_member: {
        Args: { p_workspace_id: string };
        Returns: boolean;
      };
      create_workspace_for_current_user: {
        Args: { p_name: string; p_timezone?: string; p_base_currency?: string };
        Returns: string;
      };
      current_workspace_id: {
        Args: Record<string, never>;
        Returns: string;
      };
      start_experiment: {
        Args: { p_experiment_id: string };
        Returns: undefined;
      };
    };
    Enums: {
      workspace_role: 'owner' | 'admin' | 'editor' | 'viewer';
      hypothesis_status:
        | 'draft'
        | 'ready_to_test'
        | 'testing'
        | 'evidence_review'
        | 'supported'
        | 'rejected'
        | 'inconclusive'
        | 'archived';
      experiment_type: 'historical_backtest' | 'paper_forward' | 'live_forward';
      trade_mode: 'backtest' | 'paper' | 'live';
    };
    CompositeTypes: {
      [_ in Never]: never;
    };
  };
};

export type Tables<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Row'];
export type TablesInsert<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Insert'];
export type TablesUpdate<T extends keyof Database['public']['Tables']> = Database['public']['Tables'][T]['Update'];