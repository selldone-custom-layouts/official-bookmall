<!--
  - Copyright (c) 2023. Selldone® Business OS™
  -
  - Author: M.Pajuhaan
  - Web: https://selldone.com
  - ━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
  -
  - All rights reserved. In the weave of time, where traditions and innovations intermingle, this content was crafted.
  - From the essence of thought, through the corridors of creativity, each word, and sentiment has been molded.
  - Not just to exist, but to inspire. Like an artist's stroke or a sculptor's chisel, every nuance is deliberate.
  - Our journey is not just about reaching a destination, but about creating a masterpiece.
  - Tread carefully, for you're treading on dreams.
  -->


<!--
  Reading Room: the basket and the checkout on one page (bookmall-design/a/cart.html): the title with the step pills,
  then 1 "Your basket" (the lines grouped by the seller who sells them, each group a panel with the seller's chip),
  the contact, the delivery method, the delivery address, billing and a note as numbered panels, and the order
  summary beside them (the sellers, the receipt in Selldone's own sums, what is still missing by name, Place order).

  One Selldone basket per kind of product: print books (PHYSICAL) and downloads (FILE: ebooks, audiobooks) are two
  baskets, two orders and two payments. The page says so and links the other basket when both hold something.

  Everything that works is Selldone's and stays as it was in the script below: the bill, the basket config
  (receiver, delivery, billing, the shop's checkout questions, the guest's email), coupons and prizes, the shipping
  options, the address sheet (map on or off), the settle-before-pay guard, the payment window and the service order.
  ?step=checkout (the drawer's Checkout) opens the same page at the details.
-->
<template>
  <div class="ly ly-cartpage rr-ckpage">
    <section :aria-label="t('rr.flow.title', 'Basket and checkout')" class="rr-ck-sec">
      <div class="rr-wrap">
        <rd-crumbs :items="[{ label: t('rr.flow.title', 'Basket and checkout') }]" />
        <div class="rr-ck-title">
          <div>
            <h1>{{ t("rr.flow.title", "Basket and checkout") }}</h1>
            <p v-if="!rr_empty">{{ isFile ? t("rr.flow.leadFile", "Ebooks and audiobooks are downloaded from your order page.") : t("rr.flow.lead", "One payment for every seller in this basket.") }}</p>
          </div>
          <nav v-if="!rr_empty" :aria-label="t('rr.flow.steps', 'Checkout steps')" class="rr-ck-steps">
            <a v-for="(s, i) in rr_steps" :key="s.key" :aria-current="s.state === 'cur' ? 'step' : undefined" :class="'rr-is-' + s.state" :href="'#' + rrAnchor(s)" @click.prevent="nx_scroll_to(rrAnchor(s))"
              ><i><rr-icon v-if="s.state === 'done'" :size="14" name="check" /><template v-else>{{ i + 1 }}</template></i>{{ rrStepLabel(s) }}</a
            >
          </nav>
        </div>

        <!-- Two kinds of basket: two orders, two payments -->
        <div v-if="rr_kinds.length > 1" class="rr-ck-kinds">
          <p><rr-icon :size="18" name="info" /><span>{{ t("rr.flow.kindsNote", "Print books and downloads are two separate orders, each with its own payment. Check out one, then the other.") }}</span></p>
          <div class="rr-chip-row">
            <router-link v-for="k in rr_kinds" :key="k.code" :aria-current="k.code === type ? 'page' : undefined" :class="['rr-chip', { 'rr-is-on': k.code === type }]" :to="{ params: { type: k.code }, query: {} }"
              ><rr-icon :name="k.icon" :size="16" />{{ k.label }}<b>{{ k.count }}</b></router-link
            >
          </div>
        </div>

        <!-- ▆▆▆▆ Empty ▆▆▆▆ -->
        <div v-if="rr_empty" class="rr-empty rr-ck-empty">
          <span class="rr-scene rr-empty-art"><img v-if="rr_empty_photo" :src="rr_empty_photo" alt="" decoding="async" /></span>
          <h2 class="rr-empty-title">{{ t("rr.flow.emptyT", "Your basket is empty") }}</h2>
          <p class="rr-empty-text">{{ t("rr.flow.emptyP", "Books you add from any seller wait here until you check out.") }}</p>
          <div class="rr-empty-act">
            <router-link :to="shopTo" class="rr-btn rr-btn-primary">{{ t("rr.flow.browse", "Browse all books") }}</router-link>
          </div>
        </div>

        <div v-else class="rr-ck">
          <div class="rr-ck-main">
            <!-- 1. The basket, grouped by seller -->
            <section id="co-basket" aria-labelledby="co0">
              <div class="rr-ck-h">
                <span class="rr-n">1</span>
                <h2 id="co0">{{ t("rr.flow.yourBasket", "Your basket") }}</h2>
                <span class="rr-muted">{{ t("rr.flow.books", { one: "{n} book", other: "{n} books" }, { n: units }) }}</span>
              </div>
              <p class="rr-ck-intro">{{ t("rr.flow.grouped", "Books are grouped by the seller who sells them.") }}</p>
              <article v-for="g in rr_groups" :key="g.key" :aria-label="t('rr.flow.from', 'From {seller}', { seller: g.name })" class="rr-grp">
                <div class="rr-grp-head">
                  <component :is="g.to ? 'router-link' : 'span'" :to="g.to || undefined" class="rr-seller-chip"
                    ><span class="rr-seller-logo">{{ g.initials }}<img v-if="g.logo" :src="g.logo" alt="" height="26" width="26" @error="$event.target.remove()" @load="$event.target.parentNode.classList.add('rr-is-loaded')" /></span
                    ><bdi>{{ g.name }}</bdi></component
                  >
                  <div class="rr-grp-meta">
                    <span v-if="isFile"><rr-icon name="download" />{{ t("rr.flow.byDownload", "Delivered by download") }}</span>
                    <span v-else><rr-icon name="truck" />{{ t("rr.flow.shipBelow", "Delivery is chosen below") }}</span>
                  </div>
                </div>
                <div class="rr-grp-body">
                  <div v-for="it in g.lines" :key="it.id" class="rr-ln">
                    <router-link :to="productTo({ id: it.product_id })" aria-hidden="true" class="rr-mini-plate" tabindex="-1"><img :src="nx_img(it)" alt="" /></router-link>
                    <div class="rr-ln-info">
                      <p class="rr-ln-t"><router-link :to="productTo({ id: it.product_id })">{{ it.product?.title }}</router-link></p>
                      <p v-if="rrLineMeta(it)" class="rr-ln-m"><bdi>{{ rrLineMeta(it) }}</bdi></p>
                      <p class="rr-ln-each">
                        <span>{{ t("rr.flow.each", "{price} each", { price: nx_money(it.price) }) }}</span
                        ><span v-if="rrDigital(it)" class="rr-tag"><rr-icon name="download" />{{ t("rr.flow.download", "Download · no shipping") }}</span>
                      </p>
                      <button :aria-label="t('rr.flow.removeOf', 'Remove {name} from the basket', { name: it.product?.title || '' })" class="rr-text-btn rr-ln-rm" type="button" @click="nx_remove(it)">{{ t("rr.flow.remove", "Remove") }}</button>
                    </div>
                    <ly-line-qb :item="it" class="rr-ln-q" />
                    <div class="rr-ln-p">
                      <b>{{ nx_money(it.price * nx_shown(it)) }}</b
                      ><template v-if="it.dis > 0"
                        ><s>{{ nx_money((it.price + it.dis) * nx_shown(it)) }}</s
                        ><em>{{ t("rr.flow.save", "Save {amount}", { amount: nx_money(it.dis * nx_shown(it)) }) }}</em></template
                      >
                    </div>
                  </div>
                </div>
                <div v-if="isFile" class="rr-grp-ship">
                  <p class="rr-digi-note"><rr-icon name="download" /><span>{{ t("rr.flow.digiNote", "Nothing to ship from {seller}: ebooks and audiobooks are downloaded from your order page.", { seller: g.name }) }}</span></p>
                </div>
                <div class="rr-grp-foot">
                  <p class="rr-grp-sub">
                    <span>{{ t("rr.flow.booksN", { one: "{n} book", other: "{n} books" }, { n: g.count }) }}</span
                    ><span>{{ t("rr.flow.fromSeller", "From {seller}", { seller: g.name }) }} <b>{{ nx_money(g.sum) }}</b></span>
                  </p>
                </div>
              </article>
            </section>

            <!-- 2. Contact -->
            <section id="co-details" aria-labelledby="co1" class="rr-panel">
              <div class="rr-ck-h">
                <span class="rr-n">{{ rrNo("details") }}</span>
                <h2 id="co1">{{ t("rr.flow.contact", "Contact") }}</h2>
              </div>
              <p v-if="user" class="rr-ck-intro">{{ t("rr.flow.signedAs", "Signed in as {name}.", { name: user.name || user.email || "" }) }}</p>
              <p v-else-if="busy_user" class="rr-ck-intro">{{ t("rr.flow.checking", "Checking your sign-in…") }}</p>
              <p v-else-if="has_guest_payment" class="rr-ck-intro">{{ isFile ? t("rr.flow.forLinks", "For the receipt and the download links. Checkout does not need an account.") : t("rr.flow.forUpdates", "For the order updates. Checkout does not need an account.") }}</p>
              <p v-else class="rr-ck-intro">{{ t("rr.flow.signInToOrder", "Sign in to place the order.") }}</p>
              <div class="rr-fields">
                <div id="co-f-email" :class="['rr-field', 'rr-w3', 'f-email', { 'rr-is-bad': nx_touched.email && !nx_email_ok }]">
                  <label class="rr-field-label" for="co-email">{{ t("rr.flow.email", "Email") }}</label>
                  <input
                    id="co-email"
                    :aria-invalid="nx_touched.email && !nx_email_ok ? 'true' : undefined"
                    :disabled="!!user || (!user && !has_guest_payment)"
                    :value="nx_email"
                    aria-describedby="co-email-e"
                    autocomplete="email"
                    class="rr-input"
                    inputmode="email"
                    name="email"
                    type="email"
                    @blur="nx_save_contact"
                    @input="nx_email = $event.target.value"
                  />
                  <p id="co-email-e" class="rr-field-err"><rr-icon :size="15" name="info" />{{ t("rr.flow.emailHint", "Enter an email address for the receipt") }}</p>
                </div>
                <div v-if="has_delivery && !isService" id="co-f-phone" :class="['rr-field', 'rr-w3', 'f-phone', { 'rr-is-bad': nx_touched.phone && !nx_phone_ok }]">
                  <label class="rr-field-label" for="co-phone">{{ t("rr.flow.phone", "Phone") }}</label>
                  <input
                    id="co-phone"
                    :aria-invalid="nx_touched.phone && !nx_phone_ok ? 'true' : undefined"
                    :placeholder="t('rr.flow.phonePh', 'For the courier')"
                    :value="nx_phone"
                    aria-describedby="co-phone-e"
                    autocomplete="tel"
                    class="rr-input"
                    dir="ltr"
                    name="phone"
                    type="tel"
                    @blur="nx_save_contact"
                    @input="nx_phone = $event.target.value"
                  />
                  <p id="co-phone-e" class="rr-field-err"><rr-icon :size="15" name="info" />{{ t("rr.flow.phoneHint", "Enter a phone number so the courier can reach you") }}</p>
                </div>
              </div>
              <p v-if="!user" class="rr-ck-signin">
                {{ t("rr.flow.haveAccount", "Have an account?") }}
                <a class="rr-accent" href="#" @click.prevent="NeedLogin">{{ t("rr.flow.signIn", "Sign in") }}</a>
              </p>
            </section>

            <!-- 3. Delivery method: Selldone's shipping options. One choice for the order when the marketplace ships
                 from its own warehouse (store options); one per seller only where the bill has it (vendor options). -->
            <section v-if="has_delivery && !isService && bill" id="co-delivery" aria-labelledby="co2" class="rr-panel rr-ck-dlv">
              <div class="rr-ck-h">
                <span class="rr-n">{{ rrNo("delivery") }}</span>
                <h2 id="co2">{{ t("rr.flow.deliveryH", "Delivery method") }}</h2>
                <button v-if="nx_ways_in_order.length && raSheetWays > 0" :aria-expanded="delivery_sheet ? 'true' : 'false'" aria-controls="dlvm" class="rr-text-btn rr-ck-cmp" type="button" @click="openLayer('dlvm', $event.currentTarget)">
                  {{ t("rr.flow.compareWays", "Compare the options") }}
                </button>
              </div>
              <p class="rr-ck-intro">{{ bill?.vendor_shipping_options?.length ? t("rr.flow.dlvPerSeller", "Each seller sends their own parcel: pick a method for each.") : t("rr.flow.dlvOne", "One delivery method for the whole order.") }}</p>
              <s-shop-connect-shipping-options
                :basket="basket"
                :start-package-index="0"
                @change="
                  (connect_shippings) => {
                    delivery_info.connect_shippings = connect_shippings;
                    setBasketConfig();
                  }
                "
              ></s-shop-connect-shipping-options>
              <s-order-shipping-vendors-options
                :basket="basket"
                :deliveryInfo="delivery_info"
                :start-package-index="bill?.connect_shipping_options?.length"
                @set-basket-config="setBasketConfig"
              ></s-order-shipping-vendors-options>
              <s-order-shipping-stores-options
                v-if="!delivery_sheet"
                :basket="basket"
                :delivery-info="delivery_info"
                :start-package-index="bill?.connect_shipping_options?.length + bill?.vendor_shipping_options?.length"
                @set-basket-config="setBasketConfig"
              ></s-order-shipping-stores-options>
            </section>

            <!-- 4. Delivery address, or the pickup counter -->
            <section v-if="has_delivery" id="co-address" aria-labelledby="co3" class="rr-panel">
              <div class="rr-ck-h">
                <span class="rr-n">{{ rrNo("address") }}</span>
                <h2 id="co3">{{ nx_is_pickup ? t("rr.flow.pickup", "Pickup") : isService ? t("rr.flow.serviceAddress", "Service address") : t("rr.flow.address", "Delivery address") }}</h2>
              </div>
              <p v-if="!nx_is_pickup" class="rr-ck-intro">{{ t("rr.flow.addressP", "Every parcel of this order goes to this address.") }}</p>
              <div v-if="nx_is_pickup" class="rr-addr">
                <span class="rr-addr-ic"><rr-icon name="store" /></span>
                <div class="rr-addr-tx">
                  <b><bdi>{{ receiver_info?.name || receiver_info?.title || nx_pickup_point?.name }}</bdi></b>
                  <p><bdi>{{ [receiver_info?.address, receiver_info?.city, receiver_info?.postal].filter(Boolean).join(", ") }}</bdi></p>
                  <p v-if="nx_pickup_point?.message">{{ nx_pickup_point.message }}</p>
                </div>
              </div>
              <div v-else-if="nx_has_address" class="rr-addr">
                <span class="rr-addr-ic"><rr-icon name="pin" /></span>
                <div class="rr-addr-tx">
                  <b
                    ><bdi>{{ receiver_info.name }}</bdi
                    ><template v-if="receiver_info.phone">{{ " · " }}<span dir="ltr">{{ receiver_info.phone }}</span></template></b
                  >
                  <p>
                    <bdi>{{ address_line }}</bdi
                    ><template v-if="rr_address_tail">{{ ", " + rr_address_tail }}</template>
                  </p>
                </div>
                <button class="rr-btn rr-btn-quiet rr-btn-sm" type="button" @click="openAddress()">{{ t("rr.flow.change", "Change") }}</button>
              </div>
              <template v-else>
                <button class="rr-addr rr-addr-add" type="button" @click="openAddress()">
                  <span class="rr-addr-ic"><rr-icon name="pin" /></span
                  ><span class="rr-addr-tx"
                    ><b>{{ no_map ? t("rr.flow.addAddress", "Add your address") : t("rr.flow.addOnMap", "Add on the map") }}</b
                    ><small>{{ no_map ? t("rr.flow.addAddressP", "The receiver, the street and the city") : t("rr.flow.addOnMapP", "Search a street or drop the pin at your door") }}</small></span
                  ><rr-icon name="arrowRight" />
                </button>
                <p v-if="nx_touched.address" class="rr-field-err rr-is-on"><rr-icon :size="15" name="info" />{{ t("rr.flow.needAddress", "Add a delivery address") }}</p>
              </template>
            </section>

            <!-- 5. Billing -->
            <section id="co-billing" aria-labelledby="co4" class="rr-panel">
              <div class="rr-ck-h">
                <span class="rr-n">{{ rrNo("billing") }}</span>
                <h2 id="co4">{{ t("rr.flow.billing", "Billing address") }}</h2>
              </div>
              <p class="rr-ck-intro">{{ t("rr.flow.billingP", "The address that appears on your receipt.") }}</p>
              <div :aria-label="t('rr.flow.billing', 'Billing address')" class="rr-halves" role="radiogroup">
                <label class="rr-opt"
                  ><input :checked="!nx_billing_custom" name="ly-bill" type="radio" value="same" @change="nx_set_billing(false)" /><span class="rr-radio"></span><b>{{ has_delivery ? t("rr.flow.same", "Same as delivery") : t("rr.flow.noBilling", "No billing address") }}</b
                  ><small>{{ !has_delivery ? t("rr.flow.noBillingP", "The receipt goes to your email") : nx_is_pickup ? t("rr.flow.sameReceiver", "Use the receiver details") : t("rr.flow.sameAddress", "Use the delivery address") }}</small></label
                >
                <label class="rr-opt"
                  ><input :checked="nx_billing_custom" name="ly-bill" type="radio" value="diff" @change="nx_set_billing(true)" /><span class="rr-radio"></span><b>{{ has_delivery ? t("rr.flow.other", "A different address") : t("rr.flow.addBilling", "Add a billing address") }}</b
                  ><small>{{ t("rr.flow.otherP", "Enter it below") }}</small></label
                >
              </div>
              <div v-if="nx_billing_custom" class="rr-bill-form">
                <s-shop-billing-address-form v-model="billing" :receiver-info="receiver_info" class="ly-billform" force-show-form @change="setBasketConfig"></s-shop-billing-address-form>
              </div>
            </section>

            <!-- 6. A note with the order (the receiver's note: one for the whole order, Selldone keeps no note per seller) -->
            <section v-if="has_delivery && !isService" id="co-note" aria-labelledby="co5" class="rr-panel">
              <div class="rr-ck-h">
                <span class="rr-n">{{ rrNo("note") }}</span>
                <h2 id="co5">{{ t("rr.flow.noteH", "Note with the order") }}</h2>
                <span class="rr-muted">{{ t("rr.flow.optional", "Optional") }}</span>
              </div>
              <p class="rr-ck-intro">{{ t("rr.flow.noteP", "One note for the whole order: every seller in it can read it.") }}</p>
              <label class="rr-sr-only" for="co-n">{{ t("rr.flow.note", "Note") }}</label>
              <textarea
                id="co-n"
                :placeholder="t('rr.flow.notePh', 'A gift message, or anything the sellers should know')"
                :value="nx_note_value"
                class="rr-textarea"
                name="note"
                @blur="setBasketConfig"
                @input="nx_note_value = $event.target.value"
              ></textarea>
            </section>

            <!-- The shop's own checkout questions (Selldone) -->
            <s-order-checkout-form
              :key="'socf-' + basket?.id"
              v-model="form"
              :country="receiver_info?.country ? receiver_info.country : billing?.country"
              class="ly-coform"
              @changed="setBasketConfig"
            ></s-order-checkout-form>

            <!-- Coupons and prizes, only when the shopper has some -->
            <s-storefront-coupons-list
              v-if="!isSubscription"
              v-model="basket.coupon"
              :basket="basket"
              class="ly-offers"
              return-object
              selectable
              @loading="(val) => (refreshing_price = val)"
              @update:model-value="selectCoupon"
            ></s-storefront-coupons-list>
            <s-storefront-lottery-prizes-list
              v-if="!isSubscription"
              v-model="basket.lottery"
              :basket="basket"
              class="ly-offers"
              return-object
              selectable
              @loading="(val) => (refreshing_price = val)"
              @update:model-value="selectLottery"
            ></s-storefront-lottery-prizes-list>
          </div>

          <!-- The order summary -->
          <aside id="co-pay" :aria-label="t('rr.flow.summary', 'Order summary')" class="rr-ck-aside">
            <div :class="['rr-panel', 'rr-sum', { 'rr-is-busy': busy_bill || refreshing_price || busy_save }]">
              <h2>{{ t("rr.flow.summary", "Order summary") }}</h2>
              <div class="rr-sum-sellers">
                <div v-for="g in rr_groups" :key="g.key" class="rr-sum-s">
                  <span class="rr-seller-logo">{{ g.initials }}<img v-if="g.logo" :src="g.logo" alt="" height="30" width="30" @error="$event.target.remove()" @load="$event.target.parentNode.classList.add('rr-is-loaded')" /></span>
                  <span class="rr-sum-n"
                    ><b><bdi>{{ g.name }}</bdi></b
                    ><small>{{ t("rr.flow.booksN", { one: "{n} book", other: "{n} books" }, { n: g.count }) }}<template v-if="isFile"> · {{ t("rr.flow.downloadOnly", "Download only") }}</template></small></span
                  >
                  <span class="rr-amt">{{ nx_money(g.sum) }}</span>
                </div>
              </div>
              <dl v-if="bill" class="rr-receipt">
                <div>
                  <dt>{{ t("rr.flow.booksCount", "Books ({n})", { n: units }) }}</dt>
                  <dd>{{ nx_money(nx_rc.full) }}</dd>
                </div>
                <div v-if="nx_rc.save > 0" class="rr-save">
                  <dt>{{ t("rr.flow.youSave", "You save") }}</dt>
                  <dd>−{{ nx_money(nx_rc.save) }}</dd>
                </div>
                <div v-if="nx_rc.offer > 0" class="rr-save">
                  <dt>{{ t("rr.flow.offers", "Offers") }}</dt>
                  <dd>−{{ nx_money(nx_rc.offer) }}</dd>
                </div>
                <div v-if="discount_code_amount > 0" class="rr-save">
                  <dt>{{ discount_code?.code ? t("rr.flow.codeNamed", "Code {code}", { code: discount_code.code }) : t("rr.flow.code", "Discount code") }}</dt>
                  <dd>−{{ nx_money(discount_code_amount) }}</dd>
                </div>
                <div v-if="coupon && coupon_discount > 0" class="rr-save">
                  <dt>{{ coupon.title || $t("global.commons.coupon") }}</dt>
                  <dd>−{{ nx_money(coupon_discount) }}</dd>
                </div>
                <div v-if="customer_club_discount > 0" class="rr-save">
                  <dt>{{ t("rr.flow.club", "Club") }}</dt>
                  <dd>−{{ nx_money(customer_club_discount) }}</dd>
                </div>
                <div v-if="wallet" class="rr-save">
                  <dt>{{ $t("global.commons.my_wallet") }}</dt>
                  <dd>−{{ nx_money(wallet) }}</dd>
                </div>
                <div v-if="has_delivery && !isService">
                  <dt>
                    {{ t("rr.flow.delivery", "Delivery") }}<small v-if="nx_way_line">{{ nx_way_line }}</small>
                  </dt>
                  <dd>{{ nx_way || nx_rc.delivery >= 0 ? nx_delivery_value : t("rr.flow.afterAddress", "After your address") }}</dd>
                </div>
                <div v-else-if="isFile">
                  <dt>{{ t("rr.flow.delivery", "Delivery") }}</dt>
                  <dd>{{ t("rr.flow.byDownloadShort", "By download") }}</dd>
                </div>
                <div v-if="bill.tax">
                  <dt>{{ $t("global.commons.tax") }}</dt>
                  <dd>{{ nx_money(bill.tax) }}</dd>
                </div>
                <div class="rr-total">
                  <dt>{{ t("rr.flow.total", "Total") }}</dt>
                  <dd>{{ nx_money(nx_rc.total) }}</dd>
                </div>
              </dl>
              <p v-else-if="!busy_bill" class="rr-sum-fine"><rr-icon :size="15" name="info" />{{ t("rr.flow.billError", "We could not work out the bill. Please reload the page.") }}</p>
              <div v-if="!isSubscription" class="ly-code rr-dcode">
                <s-discount-code-input
                  v-model="basket.discount_code"
                  :basket="basket"
                  :currency="basket.currency"
                  @loading="(val) => (refreshing_price = val)"
                  @update:model-value="selectDiscountCode"
                />
              </div>
              <div v-if="rr_no_way" class="rr-miss" data-miss role="status">
                <p><rr-icon name="truck" />{{ t("rr.flow.noWayT", "No delivery method reaches this address yet") }}</p>
                <span class="rr-miss-p">{{ t("rr.flow.noWayP", "The order cannot be placed to this address. Try another address, or ask the shop.") }}</span>
                <ul>
                  <li><a class="rr-miss-a" href="#co-address" @click.prevent="openAddress()">{{ t("rr.flow.changeAddress", "Change the address") }}</a></li>
                  <li><router-link :to="dmContactTo" class="rr-miss-a">{{ t("rr.flow.contactShop", "Contact the shop") }}</router-link></li>
                </ul>
              </div>
              <div v-else-if="nx_no_gateway" class="rr-miss ly-nogw">
                <p><rr-icon name="lock" />{{ t("rr.flow.noPayT", "This shop is not taking payment right now") }}</p>
                <span class="rr-miss-p">{{ t("rr.flow.noPayP", "The order cannot be placed until the shop adds a payment method. Your basket is kept.") }}</span>
                <router-link :to="dmContactTo" class="rr-miss-a">{{ t("rr.flow.contactShop", "Contact the shop") }}</router-link>
              </div>
              <div v-else-if="nx_missing.length" :class="['rr-miss', { 'rr-is-tried': nx_tried }]" data-miss role="status">
                <p><rr-icon name="info" />{{ t("rr.flow.missT", "Before you place the order, add:") }}</p>
                <ul>
                  <li v-for="m in nx_missing" :key="m.key">
                    <a :href="'#co-' + m.key" class="rr-miss-a" @click.prevent="rrMissGo(m.key)">{{ rrMissLabel(m.key) }}</a>
                  </li>
                </ul>
              </div>
              <p v-else-if="pay_blocker" class="rr-sum-fine"><rr-icon :size="15" name="info" />{{ pay_blocker }}</p>
              <div v-if="!nx_no_gateway && !rr_no_way" class="rr-place">
                <span class="rr-place-t"
                  ><small>{{ t("rr.flow.toPay", "To pay") }}</small><b>{{ nx_money(nx_rc.total) }}</b></span
                >
                <button :disabled="busy_submit" class="rr-btn rr-btn-primary rr-btn-lg place" type="button" @click="nx_place">
                  <span v-if="busy_save || busy_bill || busy_submit" aria-hidden="true" class="rr-spin"></span><rr-icon v-else name="lock" />{{ rr_place_label }}
                </button>
              </div>
              <p v-if="!nx_no_gateway && !rr_no_way" class="rr-sum-fine">{{ nx_cod_only ? (nx_is_pickup ? t("rr.flow.codPickup", "You pay in cash when you collect the order. Nothing is charged online.") : t("rr.flow.cod", "You pay in cash when the order arrives. Nothing is charged online.")) : t("rr.flow.payNext", "A secure payment window opens next: you choose how to pay there.") }}</p>
            </div>
            <div class="rr-trust">
              <p v-if="isFile"><rr-icon name="download" /><span>{{ t("rr.flow.trustFile", "Your order page holds the download links once the payment is recorded.") }}</span></p>
              <p><rr-icon name="chat" /><span>{{ t("rr.flow.trustChat", "Your order page shows the progress of the order and lets you send a message about it.") }}</span></p>
              <p v-if="!isFile && rr_return_days > 0"><rr-icon name="returns" /><span>{{ t("rr.flow.trustReturns", "Returns accepted within {n} days.", { n: rr_return_days }) }}</span></p>
            </div>
          </aside>
        </div>
      </div>
    </section>

    <!-- ▆▆▆▆ The delivery sheet: every way, its windows, the counter ▆▆▆▆ -->
    <ly-modal id="dlvm" :title="t('rr.flow.deliveryH', 'Delivery method')">
      <template v-if="delivery_sheet && basket && bill">
        <p class="md-lead">{{ nx_cod_only ? t("rr.flow.dlvLeadCod", "Every method is paid in cash on delivery. Pick one, then a time window.") : t("rr.flow.dlvLead", "Pick a method, then a time window.") }}</p>
        <ly-ship-sheet>
          <s-order-shipping-stores-options
            :basket="basket"
            :delivery-info="delivery_info"
            :start-package-index="bill?.connect_shipping_options?.length + bill?.vendor_shipping_options?.length"
            class="ly-dlsheet"
            @set-basket-config="setBasketConfig"
          ></s-order-shipping-stores-options>
        </ly-ship-sheet>
      </template>
      <template #foot>
        <button class="rr-btn rr-btn-primary" type="button" @click="delivery_sheet = false">{{ t("rr.flow.done", "Done") }}</button>
      </template>
    </ly-modal>

    <!-- ▆▆▆▆ The address sheet (map on or off) ▆▆▆▆ -->
    <kalio-address-sheet
      v-if="has_delivery"
      v-model="address_sheet"
      :center="center"
      :countries="$shop.countries?.length ? $shop.countries : null"
      :heading="isService ? t('rr.flow.whereService', 'Where should we come?') : t('rr.flow.address', 'Delivery address')"
      :lede="no_map ? t('rr.flow.addressLede0', 'The receiver and the street') : t('rr.flow.addressLede', 'Search a street or drop the pin at your door')"
      :no-map="no_map"
      :receiver-info="nx_receiver_is_pickup ? {} : receiver_info"
      @save="onClickSetLocation"
    />

    <div v-if="busy_shop" class="busy-overlay">
      <div class="text-h4 font-weight-thin">{{ $t("global.commons.waiting") }}...</div>
    </div>
  </div>
</template>

<script lang="ts">
import NotificationService from "@selldone/components-vue/plugins/notification/NotificationService.ts";

import { ShopTransportations } from "@selldone/core-js/enums/logistic/ShopTransportations";
import SDiscountCodeInput from "@selldone/components-vue/storefront/discount-code/input/SDiscountCodeInput.vue";
import { GtagEcommerce } from "@selldone/components-vue/plugins/gtag/GtagEcommerce";
import SStorefrontCouponsList from "@selldone/components-vue/storefront/coupon/list/SStorefrontCouponsList.vue";
import { ProductType } from "@selldone/core-js/enums/product/ProductType";
import SStorefrontLotteryPrizesList from "@selldone/components-vue/storefront/lottery/prizes-list/SStorefrontLotteryPrizesList.vue";
import VariantItemMini from "@selldone/components-vue/storefront/product/variant/VariantItemMini.vue";
import { ShopOptionsHelper } from "@selldone/core-js/helper/shop/ShopOptionsHelper";
import UTextValueDashed from "@selldone/components-vue/ui/text/value-dashed/UTextValueDashed.vue";
import { StorefrontLocalStorages } from "@selldone/core-js/helper/local-storage/StorefrontLocalStorages";
import SShopShareOrderButton from "@selldone/components-vue/storefront/order/share-order/SShopShareOrderButton.vue";
import SShopBillingAddressForm from "@selldone/components-vue/storefront/order/billing/SShopBillingAddressForm.vue";
import BillingPeriod from "@selldone/core-js/enums/subscription/BillingPeriod";
import SShopConnectShippingOptions from "@selldone/components-vue/storefront/order/shipping/connect/SShopConnectShippingOptions.vue";
import { ETA } from "@selldone/core-js/enums/logistic/ETA";
import { ShadeColor } from "@selldone/core-js/helper/color/ColorGenerator";
import { throttle } from "lodash-es";
import UPaymentStripeSplit from "@selldone/components-vue/ui/payment/stripe/split/UPaymentStripeSplit.vue";
import { BasketHelper } from "@selldone/core-js/helper/shop/BasketHelper";
import SOrderShippingVendorsOptions from "@selldone/components-vue/storefront/order/shipping/vendor/SOrderShippingVendorsOptions.vue";
import SOrderShippingStoresOptions from "@selldone/components-vue/storefront/order/shipping/store/SOrderShippingStoresOptions.vue";
import ULoadingEllipsis from "@selldone/components-vue/ui/loading/ellipsis/ULoadingEllipsis.vue";
import { Basket } from "@selldone/core-js/models";
import TemplateMixin from "@selldone/components-vue/mixin/template/TemplateMixin.ts";
import CurrencyMixin from "@selldone/components-vue/mixin/currency/CurrencyMixin.ts";
import ProductMixin from "@selldone/components-vue/mixin/product/ProductMixin.ts";
import MapMixin from "@selldone/components-vue/mixin/map/MapMixin.ts";
import AuthMixin from "@selldone/components-vue/mixin/auth/AuthMixin.ts";
import ClubMixin from "@selldone/components-vue/mixin/club/ClubMixin.ts";
import DateMixin from "@selldone/components-vue/mixin/date/DateMixin.ts";
import SOrderCheckoutForm from "@selldone/components-vue/storefront/order/checkout/SOrderCheckoutForm.vue";
import { WeekDays } from "@selldone/core-js/enums/logistic/WeekDays";
import { TimeSpans } from "@selldone/core-js/enums/logistic/TimeSpans";
import KalioCartLines from "../../../components/kalio/checkout/KalioCartLines.vue";
import KalioOftenAdded from "../../../components/kalio/KalioOftenAdded.vue";
import KalioAddressSheet from "../../../components/kalio/checkout/KalioAddressSheet.vue";
import { formatDate, t } from "../../../components/kalio/i18n/kalio-i18n";
import LyCart from "../../../components/ly/buy/ly-cart";
import LyIcon from "../../../components/ly/LyIcon.vue";
import LyLineQb from "../../../components/ly/buy/LyLineQb.vue";
import LyPt from "../../../components/ly/ui/LyPt.vue";
import LyEmpty from "../../../components/ly/ui/LyEmpty.vue";
import LyCard from "../../../components/ly/ui/LyCard.vue";
import LyModal from "../../../components/ly/ui/LyModal.vue";
import LyShipSheet from "../../../components/ly/buy/LyShipSheet.vue";
import LyNumeral from "../../../components/ly/ui/LyNumeral.vue";
import RrIcon from "../../../components/ly/room/shell/RrIcon.vue";
import RdCrumbs from "../../../components/ly/read/RdCrumbs.vue";
import { slotPhoto } from "../../../components/ly/ly-photos";
import { loadVendors, market, vendorIcon, vendorInitials, vendorTo } from "../../../components/ly/room/rr-market";
import { authorOf, formatKind, returnDays } from "../../../components/ly/room/shell/rr-shell";

export default {
  name: "StorefrontPageBasketCart",
  mixins: [
    TemplateMixin,
    CurrencyMixin,
    ProductMixin,
    MapMixin,
    AuthMixin,
    ClubMixin,
    DateMixin,
    LyCart,
  ],

  components: {
    LyIcon,
    LyLineQb,
    LyPt,
    LyEmpty,
    LyCard,
    LyModal,
    LyShipSheet,
    LyNumeral,
    RrIcon,
    RdCrumbs,
    KalioCartLines,
    KalioOftenAdded,
    KalioAddressSheet,
    SOrderCheckoutForm,
    ULoadingEllipsis,
    SOrderShippingStoresOptions,
    SOrderShippingVendorsOptions,
    UPaymentStripeSplit,

    SShopConnectShippingOptions,
    SShopBillingAddressForm,
    SShopShareOrderButton,

    VariantItemMini,
    SStorefrontLotteryPrizesList,
    SStorefrontCouponsList,
    SDiscountCodeInput,
  },

  inject: ["$shop"],
  /**
   * ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
   *  🔷 Props
   * ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
   */
  props: {},
  /**
   * ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
   *  🔷 Data
   * ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
   */
  data: () => ({
    ETA: ETA,

    types: ProductType,
    type: ProductType.PHYSICAL.code,

    center: null, //{ lat: 40.943397271692135, lng: -73.83711692458752 },

    map_dialog: false,
    dialog_pre: false,

    delivery_info: {},

    startup_mode_map_dialog: "default",

    //-------------- Lottery Prize ---------------
    lottery_win_selected_variant: null,

    show_package_info: false,

    //-------------- Billing Info -------------
    busy_bill: false,

    same_billing: true,

    billing: null,

    busy_save: false,

    guest_email: null,

    form: null,
    //-------------- Billing Info -------------

    refreshing_price: false,

    //-------------- Service -------------
    busy_submit: false,

    //-------------- Dynamic buttons -------------
    intersect_location_btn: false,
    intersect_payment_btn: false,

    //-------------- Kalio -------------
    address_sheet: false,
    guest_email_touched: false,

    //-------------- Reading Room -------------
    rr_market: market,
  }),
  /**
   * ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
   *  🔷 Computed
   * ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
   */
  computed: {
    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ Reading Room ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅
    rr_empty() {
      return !(this.basket && this.basket.items && this.basket.items.length);
    },
    rr_empty_photo() {
      return slotPhoto("empty");
    },
    /* The kinds of basket that hold something (print books and downloads are two Selldone baskets: two orders). */
    rr_kinds() {
      const words = {
        PHYSICAL: [t("rr.flow.kindPrint", "Print books"), "book"],
        FILE: [t("rr.flow.kindFile", "Downloads"), "download"],
        VIRTUAL: [t("rr.flow.kindVirtual", "Digital items"), "tag"],
        SERVICE: [t("rr.flow.kindService", "Services"), "clock"],
        SUBSCRIPTION: [t("rr.flow.kindSub", "Subscriptions"), "returns"],
      };
      const all = Object.values(ProductType).map((x) => {
        const b = this.getBasket(x.code);
        const count = (b?.items || []).reduce((n, it) => n + (it.count || 0), 0);
        return { code: x.code, count, label: (words[x.code] || [x.code])[0], icon: (words[x.code] || [0, "bag"])[1] };
      });
      /* shown only when a basket of another kind holds something */
      if (!all.some((k) => k.count > 0 && k.code !== this.type)) return [];
      return all.filter((k) => k.count > 0);
    },
    /* The lines by the seller who sells them (basket item.vendor_id; 0 is the shop itself), in the basket order. */
    rr_groups() {
      const groups = new Map();
      for (const it of this.nx_lines) {
        const id = it.vendor_id || 0;
        if (!groups.has(id)) {
          const v = id ? (this.rr_market.vendors || []).find((x) => x.id === id) : null;
          const name = v?.name || this.dmShopName;
          groups.set(id, { key: id, name, to: v ? vendorTo(v) : null, logo: v ? vendorIcon(v) : null, initials: vendorInitials({ name }), lines: [], count: 0, sum: 0 });
        }
        const g = groups.get(id);
        const n = this.nx_shown(it);
        g.lines.push(it);
        g.count += n;
        g.sum += (Number(it.price) || 0) * n;
      }
      return [...groups.values()];
    },
    rr_steps() {
      return this.pr_steps.filter((s) => s.key !== "delivery" || (this.has_delivery && !this.isService));
    },
    rr_place_label() {
      if (this.is_service_need_pricing) return this.$t("basket_page.pre_confirm_service");
      return t("rr.flow.place", "Place order");
    },
    /* An address is in and no delivery method reaches it (a courier limited to a radius, a pickup way without a
       pickup point): said plainly, instead of "not taking payment" (cash on delivery needs a delivery). */
    rr_no_way() {
      if (!this.has_delivery || this.isService || !this.isPhysical || !this.bill || this.busy_bill || this.busy_save) return false;
      if (!this.nx_has_address) return false;
      if (this.bill.connect_shipping_options?.length || this.bill.vendor_shipping_options?.length) return false;
      return !this.nx_ways_in_order.length;
    },
    /* City, state and ZIP after the street, unless the street line already names them (a searched place does). */
    rr_address_tail() {
      const r = this.receiver_info || {};
      const line = String(this.address_line || "").toLowerCase();
      if (r.postal && line.includes(String(r.postal).toLowerCase())) return "";
      return [r.city, r.state, r.postal].filter((x) => x && !line.includes(String(x).toLowerCase())).join(" ");
    },
    rr_return_days() {
      return returnDays();
    },
    /* Regent: the "Compare the options" sheet lists the shop's own ways (store shipping options); in a marketplace a
       basket whose lines all ship from their sellers has none there, and the sheet was empty without a word: the
       link shows only when the sheet has ways to compare */
    raSheetWays() {
      return (this.bill?.store_shipping_options || []).reduce((n, o) => n + ((o && o.transportations) || []).length, 0);
    },
    receiver_info() {
      return this.basket?.receiver_info || null; // Kalio: no basket yet (a guest with nothing in it)
    },
    theme() {
      return this.$shop.theme;
    },
    busy_shop() {
      return this.$store.getters.getBusyShop;
    },

    isSubscription() {
      return this.type === ProductType.SUBSCRIPTION.code;
    },

    checkout() {
      return ShopOptionsHelper.GetCheckout(this.$shop);
    },
    no_map() {
      return !ShopOptionsHelper.HasMap(this.$shop);
    },

    size_unit() {
      return ShopOptionsHelper.GetSizeUnit(this.$shop);
    },

    mass_unit() {
      return ShopOptionsHelper.GetMassUnit(this.$shop);
    },

    light_checkout() {
      return this.$shop.theme?.light_checkout;
    },
    //-------------- Lottery Prize ---------------
    prize() {
      if (!this.basket) return null;
      return this.basket?.lottery;
    },

    //-------------- Discount Code ---------------
    discount_code() {
      return this.basket?.discount_code;
    },

    basket() {
      return this.getBasket(this.type) as Basket;
    },

    bill() {
      return this.basket ? (this.basket.bill as Basket.ICalculatedBill) : null;
    },
    can_pay() {
      return this.bill?.can_pay; // IMPORTANT! If for any reason user can not pay this order then it should be false!
    },

    isPhysical() {
      return this.type === ProductType.PHYSICAL.code;
    },
    isVirtual() {
      return this.type === ProductType.VIRTUAL.code;
    },
    isFile() {
      return this.type === ProductType.FILE.code;
    },
    isService() {
      return this.type === ProductType.SERVICE.code;
    },
    is_service_need_pricing() {
      /**
       * It needs pricing by the seller after checkout.
       */
      return BasketHelper.IsServiceAndNeedPricing(this.basket);
    },

    wallet() {
      return this.bill.wallet;
    },

    net_price() {
      return this.bill.price - (this.bill.tax_included ? this.bill.tax : 0);
    },

    final_price() {
      return this.bill && this.bill.sum;
    },

    filtered_types() {
      return Object.values(ProductType).filter((type) => {
        return this.getCount(type.code);
      });
    },

    raw_items_price() {
      return this.bill ? this.bill.items_price : 0;
    },

    //-------------- Coupon ---------------
    coupon() {
      return this.basket?.coupon;
    },
    discount_code_amount() {
      return this.bill ? this.bill.discount_code : 0;
    },

    customer_club_discount() {
      return this.bill ? this.bill.club : 0;
    },

    coupon_discount() {
      return this.bill ? this.bill.coupon : 0;
    },

    prize_discount() {
      return this.bill ? this.bill.lottery : 0;
    },

    /**
     * It determines delivery and product type support COD or not!
     */
    deliverySupportCOD() {
      return this.bill?.can_cod; // Only for physical and service!
    },

    can_pay_cod() {
      return (
        this.deliverySupportCOD &&
        this.$shop.gateways?.some(
          (gateway) => gateway.currency === this.basket.currency && gateway.cod,
        )
      );
    },

    shipping_cost() {
      return this.bill ? this.bill.delivery_price : 0;
    },
    has_custom_delivery() {
      // True when at least one item deliver by this shop (Not selldone drop-shipping or connect)
      return this.bill && this.bill.has_custom_delivery;
    },
    extra_shipping_counts() {
      // Number of shops drop shop (Main sellers)
      return this.bill && this.bill.extra_shipping_counts;
    },

    items() {
      if (!this.basket || !this.basket.items) return [];
      return this.basket?.items || [];
    },

    max_lead_time() {
      if (!this.basket) return 0;
      let max_lead = 0;
      this.basket.items.forEach((item) => {
        let lead = this.leadProduct(
          item.product,
          item.variant,
          item.vendor_product,
        );
        if (lead) max_lead = Math.max(max_lead, lead);
      });

      return max_lead;
    },

    total_price() {
      return this.bill ? this.bill.items_price : 0;
    },

    total_price_after_offer() {
      return this.total_price - this.total_offers_amount;
    },

    total_price_with_delivery() {
      let total = this.total_price_after_offer;
      if (this.shipping_cost > 0) total += this.shipping_cost;
      return total;
    },
    total_price_with_delivery_and_discount() {
      return this.total_price_with_delivery - this.discount_code_amount;
    },

    total_items_discount() {
      return this.bill ? this.bill.items_discount : 0;
    },

    cross_selling_discount() {
      return this.bill ? this.bill.cross_selling_discount : 0;
    },

    total_offers_amount() {
      return this.bill ? this.bill.offer : 0;
    },

    basketTypeCanCOD() {
      return this.type === ProductType.PHYSICAL.code;
    },

    canPayAndComplete() {
      if (this.isPhysical || this.isService || this.isSubscription) {
        if (!this.has_delivery) return true; // Seller select do not ask for shipping address.

        return (
          this.receiver_info &&
          this.receiver_info.address &&
          this.receiver_info.phone &&
          this.is_valid_location
        );
      } else if (this.isVirtual) {
        return true;
      } else if (this.isFile) {
        return true;
      }

      return false;
    },

    hasErrorInReceiverInfo() {
      if (this.isPhysical && this.has_delivery) {
        return (
          this.receiver_info &&
          this.receiver_info.address &&
          (!this.receiver_info.phone || !this.is_valid_location)
        );
      }
      return false;
    },

    has_delivery() {
      return ShopOptionsHelper.AskShippingAddress(this.$shop, this.type);
    },

    showCustomDeliveryTimeButton() {
      return (
        this.has_delivery &&
        this.receiver_info &&
        this.receiver_info.address &&
        this.is_valid_location
      );
    },

    error_message_payment() {
      if (this.isPhysical && this.has_delivery) {
        if (this.receiver_info) {
          if (!this.receiver_info.address)
            return this.$t("basket_page.errors.no_address");
          if (!this.receiver_info.phone)
            return this.$t("basket_page.errors.no_phone");
        }
      }

      return null;
    },

    is_valid_location() {
      if (this.no_map) return !!this.receiver_info.address; // Only enter address!
      return (
        this.receiver_info.location &&
        !!this.receiver_info.location.lat &&
        !!this.receiver_info.location.lng
      );
    },

    // ---------- Lottery --------
    prize_available_variants() {
      if (!this.prize || !this.prize || !this.prize.product) return [];
      return this.prize.variant
        ? [this.prize.variant]
        : this.prize.product.product_variants;
    },

    club() {
      return this.getClub();
    },

    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ Address Button (SHipping or Billing) ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅

    vendor_shipping_options() {
      return this.bill?.vendor_shipping_options;
    },
    store_shipping_options() {
      return this.bill?.store_shipping_options;
    },
    connect_shipping_options() {
      return this.bill?.connect_shipping_options;
    },
    /**
     * Check here all shipping methods are pickup!?
     */
    all_is_pickup() {
      if (
        !this.delivery_info ||
        this.connect_shipping_options
          ?.length /*In connect shipping mode always we ask shipping address*/
      )
        return false;

      if (this.vendor_shipping_options?.length) {
        return this.delivery_info.vendor_shippings.every(
          (vendor_shipping) =>
            vendor_shipping.type == ShopTransportations.Pickup.code,
        );
      }
      if (this.store_shipping_options?.length) {
        return (
          this.delivery_info.delivery_type == ShopTransportations.Pickup.code
        );
      }
      return false;
    },

    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ 🎗️ Subscription ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅
    subscription_prices() {
      return this.items.map((item) => item.subscription_price);
    },
    subscription_period() {
      return (
        this.subscription_prices.length && this.subscription_prices[0].period
      );
    },
    subscription_period_obj() {
      return (
        this.subscription_period && BillingPeriod[this.subscription_period]
      );
    },

    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ Checkout Flow ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅
    user() {
      return this.USER();
    },
    busy_user() {
      return this.$store.getters.getBusyUser;
    },
    has_guest_payment() {
      return ShopOptionsHelper.HasGuestPayment(this.$shop);
    },
    enter_guest_email_error(){
      return   !this.user &&  this.has_guest_payment && !this.guest_email // Guest email is required!
    },

    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ Kalio ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅
    /** How many things are in the basket (2 breads are 2). */
    units() {
      return this.items.reduce((sum, item) => sum + (item.count || 0), 0);
    },
    seller_count() {
      return new Set(this.items.map((item) => item.vendor_id || 0)).size;
    },
    /** Everything the shopper saves, for the receipt's pill. */
    saved_total() {
      return (
        (this.total_items_discount || 0) +
        (this.total_offers_amount || 0) +
        (this.cross_selling_discount > 0 ? this.cross_selling_discount : 0) +
        (this.discount_code_amount > 0 ? this.discount_code_amount : 0) +
        (this.customer_club_discount > 0 ? this.customer_club_discount : 0) +
        (this.coupon ? this.coupon_discount || 0 : 0) +
        (this.prize ? this.prize_discount || 0 : 0)
      );
    },
    address_line() {
      const info = this.receiver_info;
      if (!info) return "";
      return [
        info.address,
        info.no && t("basket.where.no", "No. {no}", { no: String(info.no) }),
        info.unit && t("basket.where.unit", "Unit {unit}", { unit: String(info.unit) }),
      ]
        .filter(Boolean)
        .join(", ");
    },
    /** "You save {amount}": the words before and after the price the
     *  template draws, so a language can put the amount where it reads. */
    save_words() {
      const text = t("basket.receipt.youSaveAmount", "You save {amount}");
      const at = text.indexOf("{amount}");
      return at < 0 ? [text + " ", ""] : [text.slice(0, at), text.slice(at + "{amount}".length)];
    },
    /** Every way the shop has to send this basket (shipping methods, pickup
     *  points), from the bill. */
    transportation_list() {
      const out = [];
      for (const option of this.store_shipping_options || []) out.push(...(option.transportations || []));
      for (const option of this.vendor_shipping_options || []) out.push(...(option.transportations || []));
      return out;
    },
    /** The Delivery method card shows when there is something to choose: a shipping
     *  method, a pickup point, or a delivery service. */
    show_when() {
      if (!this.has_delivery || this.isService || !this.bill) return false;
      if (this.connect_shipping_options?.length) return true;
      return this.transportation_list.some(
        (t) => t.type !== ShopTransportations.Pickup.code || t.pickups?.length,
      );
    },
    transportation_now() {
      const type = this.delivery_info?.type;
      return type ? this.transportation_list.find((t) => t.type === type) : null;
    },
    when_chip() {
      const info = this.delivery_info || {};
      const parts = [];
      if (info.date) {
        parts.push(formatDate(info.date, { weekday: "short", month: "short", day: "numeric" }));
      } else if (info.custom && info.days?.length && info.days.length < 7) {
        parts.push(info.days.map((day) => (WeekDays[day] ? this.$t(WeekDays[day].name).slice(0, 3) : day)).join(", "));
      }
      if (info.custom && info.time_spans?.length && info.time_spans.length < (this.transportation_now?.time_spans?.length || 99)) {
        parts.push(info.time_spans.map((span) => (TimeSpans[span] ? this.$t(TimeSpans[span].name) : span)).join(", "));
      }
      if (!parts.length && this.transportation_now && this.transportation_now.type !== ShopTransportations.Pickup.code)
        parts.push(t("shipping.anyTime", "Any time"));
      return parts.join(" · ");
    },
    when_text() {
      const way = this.transportation_now;
      if (!way) return t("basket.delivery.chooseHow", "Choose how it reaches you.");
      const name = this.transportationName(way);
      if (way.type === ShopTransportations.Pickup.code) {
        const place = this.receiver_info?.title || this.receiver_info?.name || this.receiver_info?.address;
        return place ? t("basket.delivery.pickupFrom", "Pickup from {place}.", { place }) : t("basket.delivery.method", "{name}.", { name });
      }
      return this.shipping_cost === 0 ? t("basket.delivery.methodFree", "{name}, free.", { name }) : t("basket.delivery.method", "{name}.", { name });
    },
    /* Walio: the four steps over the checkout. */
    steps() {
      const delivery = !this.has_delivery || this.isService || (this.is_valid_location && !this.error_message_payment);
      const contact = !!this.user || (this.has_guest_payment && !!this.guest_email && this.guest_email_ok);
      const list = [
        { key: "cart", label: "Basket", done: true },
        { key: "delivery", label: "Delivery", done: delivery },
        { key: "contact", label: "Contact", done: contact },
        { key: "pay", label: "Review & pay", done: false },
      ];
      const now = list.findIndex((s) => !s.done);
      return list.map((s, i) => ({ ...s, state: s.done ? "-done" : i === now ? "-now" : "" }));
    },
    detail_cards() {
      return (this.show_when ? 1 : 0) + (this.has_delivery ? 1 : 0) + 1;
    },
    guest_email_ok() {
      return !this.guest_email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(this.guest_email);
    },
    /** The ways to pay this basket: the shop's gateways in its currency
     *  (cash on delivery only when the delivery allows it), as Selldone's
     *  payment window lists them. null when the shop did not say. */
    payment_ways() {
      const gateways = this.$shop?.gateways;
      if (!Array.isArray(gateways)) return null;
      const currency = this.basket?.currency;
      return gateways.filter(
        (g) => g.enable !== false && (!currency || g.currency === currency) && (this.deliverySupportCOD || !g.cod),
      );
    },
    /** What still stands between the shopper and paying, in a line. */
    pay_blocker() {
      if (!this.user && !this.has_guest_payment) return t("basket.who.signInToOrder", "Sign in to place the order.");
      if (this.has_delivery && !this.is_valid_location) return t("basket.pay.needAddress", "Add your address to pay.");
      if (this.error_message_payment) return this.error_message_payment;
      if (this.enter_guest_email_error) return t("basket.pay.needEmail", "Add your email to pay.");
      if (!this.guest_email_ok) return t("basket.pay.checkEmail", "Check your email address.");
      if (this.bill && !this.can_pay) return t("basket.pay.cannotPay", "This bag cannot be paid yet.");
      if (
        this.payment_ways &&
        !this.payment_ways.length &&
        this.final_price > 0 &&
        !this.is_service_need_pricing &&
        !this.isSubscription
      )
        return t("basket.pay.noGateways", "This shop is not taking payments yet. Please check back soon.");
      return null;
    },
    can_press_pay() {
      return !this.pay_blocker && this.canPayAndComplete;
    },
    pay_label() {
      if (this.is_service_need_pricing) return this.$t("basket_page.pre_confirm_service");
      if (!this.user && !this.has_guest_payment) return t("common.signIn", "Sign in");
      if (this.has_delivery && !this.is_valid_location) return t("basket.addAddress", "Add your address");
      return t("basket.pay.label", "Pay");
    },
    pay_label_short() {
      return this.is_service_need_pricing ? this.$t("basket_page.pre_confirm_service") : this.pay_label;
    },
  },

  /**
   * ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
   *  🔷 Watch
   * ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
   */

  watch: {
    /* The tab names the stage: "Your bag", then "Checkout" (not "Open bag"). */
    nx_stage: {
      handler(stage) {
        this.setPageTitle(t("rr.flow.title", "Basket and checkout"));
      },
      immediate: true,
    },
    map_dialog(val) {
      this.$store.commit("setForceHideNavigation", val);
    },
    address_sheet(val) {
      this.$store.commit("setForceHideNavigation", val);
    },

    prize(prize) {
      this.lottery_win_selected_variant =
        prize &&
        this.prize_available_variants &&
        this.prize_available_variants.length
          ? this.prize_available_variants[0]
          : null;
    },

    type(type) {
      if (type !== this.$route.params.type)
        this.$router.replace({ params: { type: type } });
    },
    "$route.params"(params) {
      this.resetToDefault(); // 🞇 Reset to default
      this.type = params.type;
      /* the tab keeps the page name from one kind of basket to the other */
      this.$nextTick(() => setTimeout(() => this.setPageTitle(t("rr.flow.title", "Basket and checkout")), 50));
    },

    //------------- Customer previous auto save -----------

    basket(basket) {
      //  console.log("Debug basket",'Change basket!',basket)
      this.loadFromBasket();
    },
  },
  /**
   * ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
   *  🔷 Component Lifecycle Section
   * ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
   */
  created() {
    //  console.log("Debug basket",'Create basket page.')
    this.center = this.$store.getters.getInitialLocation;

    this.type = this.$route.params.type;


    GtagEcommerce.MeasuringCheckoutSteps(this.basket, 0, "");

    this.loadFromBasket();
  },
  beforeUnmount() {
    if (this.nx_dl_esc) document.removeEventListener("keydown", this.nx_dl_esc);
  },
  mounted() {
    loadVendors();
    /* the drawer Checkout (?step=checkout) opens the same page at the details */
    if (this.nx_stage === "checkout") setTimeout(() => !this.rr_empty && document.getElementById("co-details")?.scrollIntoView({ block: "start" }), 400);
    if (
      ShopOptionsHelper.HasMap(this.$shop) &&
      (!this.basket ||
        !this.basket.receiver_info ||
        !this.basket.receiver_info.location)
    )
      try {
        navigator.geolocation.getCurrentPosition((position, error) => {
          if (error) {
            console.error("Get current location", error);
            return;
          }

          if (this.basket?.receiver_info?.location) return; // Prevent lagged update location bug!
          //const userCoordinates = [position.coords.longitude, position.coords.latitude];
          this.center = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          };
        });
      } catch (e) {
        console.error(e);
      }
  },

  /**
   * ┏━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┓
   *  🔷 Methods Section
   * ┗━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━┛
   */
  methods: {
    ShadeColor,

    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ Reading Room ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅
    rrAnchor(s) {
      return s.key === "bag" ? "co-basket" : s.anchor;
    },
    rrStepLabel(s) {
      return { bag: t("rr.flow.stepBasket", "Basket"), details: t("rr.flow.stepDetails", "Details"), delivery: t("rr.flow.stepDelivery", "Delivery"), payment: t("rr.flow.stepPayment", "Payment") }[s.key] || s.label;
    },
    /* The number on a panel: the basket is 1, then the panels this basket really shows. */
    rrNo(key) {
      const list = ["details"];
      if (this.has_delivery && !this.isService && this.bill) list.push("delivery");
      if (this.has_delivery) list.push("address");
      list.push("billing");
      if (this.has_delivery && !this.isService) list.push("note");
      return list.indexOf(key) + 2;
    },
    rrDigital(it) {
      return (it.product?.type || this.type) === "FILE";
    },
    /* "Hardcover · Rowan Teague": the chosen format (the variant), else the kind of book, and the author. */
    rrLineMeta(it) {
      const full = this.ly.products.find((p) => p.id === it.product_id) || it.product || {};
      const v = it.variant || {};
      let format = [v.type, v.style, v.volume, v.pack].filter(Boolean).join(" · ");
      if (!format && this.rrDigital(it)) format = formatKind(full) === "audio" ? t("rr.flow.audio", "Audiobook · MP3 file") : t("rr.flow.ebook", "Ebook · PDF");
      return [format, authorOf(full)].filter(Boolean).join(" · ");
    },
    rrMissLabel(key) {
      return (
        {
          signin: t("rr.flow.missSignIn", "Sign in"),
          email: this.guest_email ? t("rr.flow.missEmailValid", "A valid email") : t("rr.flow.missEmail", "Email"),
          phone: t("rr.flow.missPhone", "Phone"),
          address: t("rr.flow.missAddress", "Delivery address"),
          billing: t("rr.flow.missBilling", "Billing address"),
        }[key] || key
      );
    },
    rrMissGo(key) {
      if (key === "address") {
        this.nx_touched = { ...this.nx_touched, address: true };
        return this.openAddress();
      }
      this.nx_goto(key);
    },

    // ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅ Kalio ▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅▅
    transportationName(transportation) {
      return transportation.title || this.$t(ShopTransportations[transportation.type]?.name || transportation.type);
    },
    openAddress() {
      this.address_sheet = true;
    },
    onGuestEmail() {
      this.guest_email_touched = true;
      if (this.guest_email_ok) this.setBasketConfig();
    },
    /* Pay, or take the shopper to what is still missing. */
    onPay() {
      if (!this.user && !this.has_guest_payment) return this.NeedLogin();
      if (this.has_delivery && !this.is_valid_location) return this.openAddress();
      if (this.error_message_payment) return this.openAddress();
      if (this.enter_guest_email_error || !this.guest_email_ok) {
        this.guest_email_touched = true;
        const input = this.$el?.querySelector?.(".k-cart__input");
        input?.scrollIntoView({ behavior: "smooth", block: "center" });
        input?.focus({ preventScroll: true });
        return;
      }
      if (!this.canPayAndComplete || this.pay_blocker) {
        // Nothing to fill in: show the receipt's reason (out of view on a phone).
        this.$el?.querySelector?.(".k-cart__pay")?.scrollIntoView({ behavior: "smooth", block: "center" });
        return;
      }
      if (this.is_service_need_pricing) return this.submitServiceOrder();
      this.goToPaymentBasket(null);
    },
    selectLottery(lottery) {
      // console.log("---selectLottery---", lottery);
      this.basket.lottery = lottery;
      this.$store.dispatch("setBasket", this.basket);
    },

    selectCoupon(coupon) {
      // console.log("---selectCoupon---", coupon);
      this.basket.coupon = coupon;
      this.$store.dispatch("setBasket", this.basket);
    },
    selectDiscountCode(discount_code) {
      // console.log("---selectDiscountCode---", discount_code);
      this.basket.discount_code = discount_code;
      this.$store.dispatch("setBasket", this.basket);
    },

    loadFromBasket() {
      if (!this.basket) return;

      //  console.log("watch ===> basket : Load saved values");

      // Prevent critical values be null:
      if (
        !this.basket.delivery_info ||
        Array.isArray(this.basket.delivery_info)
      )
        this.basket.delivery_info = {};
      if (
        !this.basket.receiver_info ||
        Array.isArray(this.basket.receiver_info)
      )
        this.basket.receiver_info = {};
      if (!this.basket.billing || Array.isArray(this.basket.billing))
        this.basket.billing = {};

      // this.receiver_info = Object.assign({}, this.basket.receiver_info); // Local Clone

      this.delivery_info = Object.assign({}, this.basket.delivery_info); // Local Clone

      this.billing = this.basket.billing;

      // Set map center:
      if (this.basket.delivery_info && this.basket.receiver_info.location) {
        //console.log("load-center-map", this.basket.receiver_info.location);
        this.center = {
          lat: this.basket.receiver_info.location.lat,
          lng: this.basket.receiver_info.location.lng,
        };
      }

      this.form = Object.assign({}, this.basket.form);

      this.guest_email=this.basket.guest_email;


      if (!this.bill) {
        // Fetch if not loaded!
        this.fetchBill();
      }
    },
    //---------------------------- Get Calculated Bill --------------------
    fetchBill() {
      // console.log("watch ===> basket : fetchBill");

      this.busy_bill = true;

      axios
        .get(window.XAPI.GET_BASKET_BILL(this.$shop.name, this.type))
        .then(({ data }) => {
          if (!data.error) {
            this.setBasketBill(this.basket, data.bill);
          } else {
            NotificationService.showErrorAlert(null, data.error_msg);
          }
        })
        .catch((error) => {
          NotificationService.showLaravelError(error);
        })
        .finally(() => {
          this.busy_bill = false;
        });
    },
    //---------------------------- Update customer info set --------------------

    setBasketConfig() {
      this.PENDING_UPDATE = true;
      /* (19 Nov 2026, as Galio 1.0.7) the bill is not settled while an update waits for the throttle or is on its
         way. The answer to an update is dropped when a newer one waits (below), so without this the receipt and
         Place order kept the old bill for up to ~4 s after a way change (shipping, then pickup: the shipping fee
         stayed on a pickup order). */
      this.busy_save = true;
      this.setBasketConfigThrottle();
    },
    setBasketConfigThrottle: throttle(
      function setBasketConfig() {
        this.PENDING_UPDATE = false;
        this.ly_inflight = (this.ly_inflight || 0) + 1;
        /* (Toy Fair, 24 Nov 2026) every update is numbered: the answer to an older one that comes back after a newer
           one left is dropped, or it put back the delivery it was sent with (pickup chosen, then the answer to the
           email's update arrived last and the order went back to "no way") */
        const seq = (this.ly_seq = (this.ly_seq || 0) + 1);

        this.busy_save = true;
        //console.log("🧨 setBasketConfig");

        axios
          .put(
            window.XAPI.PUT_SET_BASKET_CONFIG(this.$shop.name, this.basket.id),
            {
              // currency:this.GetUserSelectedCurrency().code, // Not important! currency set in change currency api call! Guest + User
              receiver_info: this.receiver_info,
              delivery_info: this.delivery_info,
              billing: this.billing,
              form: this.form,
              guest_email: this.guest_email,
            },
          )
          .then(({ data }) => {
            if (!data.error) {
              if (this.PENDING_UPDATE) {
                console.log(
                  "⏳ Not update local basket because of pending update!",
                );
                return; // Update only on last function call to prevent jump back basket changes!
              }
              if (seq !== this.ly_seq) return; // a newer update is on its way: its answer is the one to keep
              console.log("✅ Local cart updated.");

              // ➔ Update tax in basket (Only these items changed!)
              this.setBasketBill(this.basket, data.bill);

              // ➔ Update user delivery info:
              this.basket.receiver_info = data.receiver_info;
              this.basket.delivery_info = data.delivery_info;
              this.basket.billing = this.isObject(data.billing)
                ? data.billing
                : {}; // Solve return array!

              this.basket.form = data.form;

              this.basket.guest_email=data.guest_email
            } else {
              NotificationService.showErrorAlert(null, data.error_msg);
            }
          })
          .catch((error) => {
            NotificationService.showLaravelError(error);
          })
          .finally(() => {
            this.ly_inflight = Math.max(0, (this.ly_inflight || 0) - 1);
            /* settled only when no update waits and none is on its way */
            if (!this.PENDING_UPDATE && !this.ly_inflight) this.busy_save = false;
          });
      },
      3000,
      {
        leading: true, // Call immediately on the first call
        trailing: true, // Optional: Set to false if you don't want it called after the wait period
      },
    ),

    getCount(type) {
      let basket = this.getBasket(type);
      return basket && basket.items ? basket.items.length : 0;
    },

    getShopTransportationObject(type) {
      return ShopTransportations[type];
    },

    onClickSetLocation(info) {
      if (!info.phone) info.phone = this.USER() ? this.USER().phone : null; // Autofill phone!

      this.basket.receiver_info = info;
      this.map_dialog = false;
      this.address_sheet = false;

      this.setBasketConfig();

      GtagEcommerce.MeasuringCheckoutSteps(this.basket, 1, "");
    },

    showMap() {
      this.dialog_pre = false;
      this.$nextTick(() => {
        this.dialog_pre = true;
        this.$nextTick(() => {
          this.map_dialog = true;
        });
      });
    },

    //―――――――――――――――――――――― Final Step > Go to payment (Physical, Virtual, File) ――――――――――――――――――――

    goToPaymentBasket(gateway) {
      //―――――― 🎗️ Subscription ――――――
      // The payment process for subscription is different! We send permitted gateways from the backend.
      if (this.isSubscription) {
        if (!this.USER()) {
          // Force to log in for subscription.
          this.NeedLogin();
          return;
        }

        // Get list of gateways from subscription_price:
        const gateway_codes = this.items
          .map((item) => item.subscription_price?.gateway_code)
          .filter((g) => !!g)
          .unique();

        //  console.log('gateway_codes,',gateway_codes)

        this.ShowPaymentDialogSubscription(
          this.basket.currency,
          this.basket,
          this.bill,
          gateway_codes,
          /*Used for in site payment flow & free orders!*/
          (data) => {
            if (!this._isDestroyed)
              this.goToOrderInfo(this.type, data.target_id);
          },
        );
        return;
      }

      if (
        !this.USER() &&
        !ShopOptionsHelper.HasGuestPayment(this.getShop()) /*🥶 Guest*/
      ) {
        this.NeedLogin();
        return;
      }

      console.log(
        "🧨 goToPaymentBasket | Selected Gayteway: ",
        gateway,
        "Can COD: ",
        this.deliverySupportCOD,
      );
      /* Kalio (8 November 2026): a guest's order is bound to the device's
         guest code at the moment of buying, and Selldone's payment window
         saves that code for the order (so the order page opens it after the
         code rotates). It saves basket.code, which Selldone no longer sends
         with a guest's cart: nothing was saved, and a guest who had just
         ordered read "We can't open this order" (the owner's buyer test).
         Pass the device's guest code when the basket has none. */
      this.ShowPaymentDialogBasket(
        this.basket.code || (!this.USER() ? StorefrontLocalStorages.GetShopGuestCode() : undefined) /*🥶 Guest*/,
        this.basket,
        this.type,
        this.bill,
        this.lottery_win_selected_variant
          ? this.lottery_win_selected_variant.id
          : null,
        gateway,
        this.deliverySupportCOD,
        /*Used for in site payment flow & free orders!*/
        (data) => {
          if (!this._isDestroyed) this.goToOrderInfo(this.type, data.target_id);
        },
      );

      GtagEcommerce.MeasuringCheckoutSteps(this.basket, 2, gateway);
    },
    //―――――――――――――――――――――― Final Step > Submit service order (No payment here) (Service) ――――――――――――――――――――

    submitServiceOrder() {
      this.busy_submit = true;

      axios
        .post(
          window.XAPI.POST_SUBMIT_SERVICE_BASKET(this.$shop.name, this.type),
          {
            currency: this.GetUserSelectedCurrency().code,
            selected_variant_id: this.lottery_win_selected_variant
              ? this.lottery_win_selected_variant.id
              : null,

            code: this.basket.code /*🥶 Guest*/,
          },
        )
        .then(({ data }) => {
          if (!data.error) {
            // ▀▀▀▀▀▀▀▀▀ 🥶 Guest ▀▀▀▀▀▀▀▀▀
            if (!this.USER()) {
              // Save array of guest codes in local storage:
              StorefrontLocalStorages.AddCurrentGuestCodeToHistory(
                this.type,
                data.basket_id,
                data.code,
              );
            }

            this.fetchBasketAndShop();
            NotificationService.showSuccessAlert(
              t("basket.toast.submittedTitle", "Order submitted"),
              t("basket.toast.submittedText", "Your order has been submitted successfully. We will send bill to you."),
            );
            this.$router.push({
              name: "MyServiceOrderInfoPage",
              params: { basket_id: data.basket_id },
            });
          } else {
            NotificationService.showErrorAlert(null, data.error_msg);
          }
        })
        .catch((error) => {
          NotificationService.showLaravelError(error);
        })
        .finally(() => {
          this.busy_submit = false;
        });
    },
  },
};
</script>
