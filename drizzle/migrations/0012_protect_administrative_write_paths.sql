REVOKE INSERT,UPDATE ON public.site_content FROM authenticated;
REVOKE INSERT,UPDATE ON public.admin_settings FROM authenticated;
REVOKE SELECT ON public.commercial_orders FROM authenticated;
GRANT SELECT(id,user_id,product,amount,currency,status,provider_reference,created_at,fulfillment_status,due_at,updated_at) ON public.commercial_orders TO authenticated;
CREATE OR REPLACE FUNCTION public.protect_settled_order() RETURNS trigger LANGUAGE plpgsql SET search_path=public AS $$ BEGIN IF OLD.status IN ('paid','confirmed','refunded') AND (NEW.user_id IS DISTINCT FROM OLD.user_id OR NEW.product IS DISTINCT FROM OLD.product OR NEW.amount IS DISTINCT FROM OLD.amount OR NEW.currency IS DISTINCT FROM OLD.currency) THEN RAISE EXCEPTION 'Os dados comerciais de uma transação liquidada não podem ser alterados operacionalmente.'; END IF; RETURN NEW; END $$;
CREATE TRIGGER protect_settled_order BEFORE UPDATE ON public.commercial_orders FOR EACH ROW EXECUTE FUNCTION public.protect_settled_order();