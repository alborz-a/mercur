import {
  AuthenticatedMedusaRequest,
  MedusaResponse,
} from "@medusajs/framework/http"
import { ContainerRegistrationKeys } from "@medusajs/framework/utils"
import { ProductChangeActionType } from "@mercurjs/types"

import { assertScalarValuesNotOnOtherProduct } from "../../../../utils/assert-scalar-values-not-on-other-product"
import { confirmProductChangeWorkflow } from "../../../../../workflows/product-edit/workflows/confirm-product-change"
import { AdminConfirmProductChangeType } from "../../validators"

export const POST = async (
  req: AuthenticatedMedusaRequest<AdminConfirmProductChangeType>,
  res: MedusaResponse
) => {
  // Queued attribute actions apply at confirm time, so guard them here too.
  const query = req.scope.resolve(ContainerRegistrationKeys.QUERY)
  const {
    data: [change],
  } = await query.graph({
    entity: "product_change",
    fields: ["actions.*"],
    filters: { id: req.params.id },
  })
  for (const action of (change?.actions ?? []) as any[]) {
    if (!action || action.applied) continue
    const details = (action.details ?? {}) as Record<string, any>
    const isAdd =
      action.action === ProductChangeActionType.ATTRIBUTE_ADD ||
      action.action === ProductChangeActionType.VARIANT_ATTRIBUTE_ADD
    const isUpdate =
      action.action === ProductChangeActionType.ATTRIBUTE_UPDATE ||
      action.action === ProductChangeActionType.VARIANT_ATTRIBUTE_UPDATE
    if (isAdd && details.attribute?.id) {
      await assertScalarValuesNotOnOtherProduct(req.scope, action.product_id, [
        {
          id: details.attribute.id,
          value_ids: details.attribute.value_ids,
        },
      ])
    } else if (isUpdate && details.update?.id) {
      const u = details.update
      await assertScalarValuesNotOnOtherProduct(req.scope, action.product_id, [
        {
          id: u.id,
          value_ids: [...(u.value_ids ?? []), ...(u.add ?? [])].filter(
            (a: unknown): a is string => typeof a === "string",
          ),
        },
      ])
    }
  }

  await confirmProductChangeWorkflow(req.scope).run({
    input: {
      ids: [req.params.id],
      confirmed_by: req.auth_context?.actor_id,
      internal_note: req.validatedBody?.internal_note,
      revisions:
        req.validatedBody?.revision === undefined
          ? undefined
          : { [req.params.id]: req.validatedBody.revision },
      additional_data: req.validatedBody?.additional_data,
    },
  })

  res.json({
    id: req.params.id,
    object: "product_change",
    deleted: true,
  })
}
