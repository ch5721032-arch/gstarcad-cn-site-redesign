(function(){
  var products = window.GSTAR_PRODUCTS || [];
  if(!products.length) return;

  var bySlug = {};
  products.forEach(function(product){
    bySlug[product.slug] = product;
  });

  var picker = document.getElementById("productPicker");

  function esc(value){
    return String(value == null ? "" : value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function icon(name){
    return '<svg class="icon"><use href="#i-' + esc(name) + '"/></svg>';
  }

  function query(selector, root){
    return (root || document).querySelector(selector);
  }

  function queryAll(selector, root){
    return Array.prototype.slice.call((root || document).querySelectorAll(selector));
  }

  function currentSlug(){
    try {
      return new URLSearchParams(window.location.search).get("product");
    } catch(error) {
      return null;
    }
  }

  function writeSlugToUrl(slug){
    try {
      var url = new URL(window.location.href);
      url.searchParams.set("product", slug);
      window.history.replaceState(null, "", url.toString());
    } catch(error) {
      // Local file URLs can restrict history updates; the picker still works.
    }
  }

  function buildPicker(){
    if(!picker) return;
    var groupOrder = [];
    var groups = {};
    products.forEach(function(product){
      if(!groups[product.group]){
        groups[product.group] = [];
        groupOrder.push(product.group);
      }
      groups[product.group].push(product);
    });
    picker.innerHTML = groupOrder.map(function(groupName){
      return '<optgroup label="' + esc(groupName) + '">' + groups[groupName].map(function(product){
        return '<option value="' + esc(product.slug) + '">' + esc(product.name) + '</option>';
      }).join("") + '</optgroup>';
    }).join("");
  }

  function releaseCards(product, index){
    if(index === 0) return product.highlights;
    if(index === 1){
      return product.highlights.map(function(item){
        return {
          title: "Improved " + item.title,
          desc: "Refined " + item.title.toLowerCase() + " with clearer workflows and more consistent output.",
          note: "PREVIOUS RELEASE"
        };
      });
    }
    return product.highlights.map(function(item){
      return {
        title: "Core " + item.title,
        desc: "The foundation release introduced " + item.title.toLowerCase() + " into the product workflow.",
        note: "EARLY RELEASE"
      };
    });
  }

  function applyProduct(slug, updateUrl){
    var product = bySlug[slug] || products[0];
    if(!product) return;

    document.body.setAttribute("data-product", product.slug);
    document.title = product.name + " | Gstarsoft Product Detail";
    var meta = query('meta[name="description"]');
    if(meta) meta.setAttribute("content", "Unified product detail page prototype for " + product.name + ".");
    if(picker) picker.value = product.slug;

    var breadcrumb = query(".product-breadcrumb");
    if(breadcrumb){
      var crumbLinks = queryAll("a", breadcrumb);
      if(crumbLinks[2]){
        crumbLinks[2].textContent = product.family;
        crumbLinks[2].setAttribute("href", "#overview");
      }
      var last = breadcrumb.lastElementChild;
      if(last) last.textContent = product.name;
    }

    var kicker = query(".product-kicker");
    if(kicker) kicker.innerHTML = '<span class="tag-new">' + esc(product.badge) + '</span> ' + esc(product.kicker);

    var h1 = query(".product-hero h1");
    if(h1) h1.innerHTML = esc(product.name) + '<span>' + esc(product.tagline) + '</span>';

    var lead = query(".product-hero-lead");
    if(lead) lead.textContent = product.lead;

    var heroBadges = query(".product-hero-proof");
    if(heroBadges){
      heroBadges.innerHTML = product.badges.map(function(item){
        return '<span>' + icon(item.icon) + esc(item.text) + '</span>';
      }).join("");
    }

    var visualFile = query(".product-cad-file");
    if(visualFile) visualFile.textContent = product.visualFile;
    var visualStatus = query(".product-cad-bar .status");
    if(visualStatus) visualStatus.textContent = product.visualStatus;

    var proofBand = query(".proof-band-inner");
    if(proofBand){
      proofBand.innerHTML = product.proof.map(function(item){
        return '<div class="proof-band-item">' + icon(item.icon) +
          '<div><strong>' + esc(item.title) + '</strong><span>' + esc(item.desc) + '</span></div></div>';
      }).join("");
    }

    var why = document.getElementById("why");
    if(why){
      var whyLabel = query(".section-label", why);
      var whyTitle = query("h2", why);
      var whyIntro = query(".product-section-head p", why);
      if(whyLabel) whyLabel.textContent = product.valueTag;
      if(whyTitle) whyTitle.textContent = product.valueTitle;
      if(whyIntro) whyIntro.textContent = "This unified template presents the product-specific proof, workflow fit and practical next steps for " + product.name + ".";

      var primary = query('[data-slot="Primary value proposition"]', why);
      if(primary){
        var tag = query(".tag-new", primary);
        var heading = query("h3", primary);
        var copy = query("p", primary);
        if(tag) tag.textContent = product.valueTag;
        if(heading) heading.textContent = product.valueTitle;
        if(copy) copy.textContent = product.valueBody;
      }
    }

    var bentoStack = query(".bento-stack");
    if(bentoStack){
      bentoStack.innerHTML = product.bento.map(function(item){
        return '<article class="bento-card">' + icon(item.icon) +
          '<h3>' + esc(item.title) + '</h3><p>' + esc(item.desc) + '</p></article>';
      }).join("");
    }

    var whatsNew = document.getElementById("whats-new");
    if(whatsNew){
      var whatsTitle = query(".product-section-head h2", whatsNew);
      var whatsIntro = query(".product-section-head p", whatsNew);
      var versionHeadCopy = query(".version-head p", whatsNew);
      if(whatsTitle) whatsTitle.textContent = "What's new in " + product.name + ".";
      if(whatsIntro) whatsIntro.textContent = "Product-specific release highlights share one versioned content structure across the entire product range.";
      if(versionHeadCopy) versionHeadCopy.textContent = "Prototype interaction: switch release view and keep the same product template.";

      var versionTabs = query(".version-tabs", whatsNew);
      var versionPanels = queryAll(".version-panel", whatsNew);
      if(versionTabs){
        versionTabs.innerHTML = product.versionLabels.map(function(label, index){
          return '<button class="' + (index === 0 ? "on" : "") + '" type="button" role="tab" aria-selected="' +
            (index === 0 ? "true" : "false") + '" data-version="' + esc(label) + '">' + esc(label) + '</button>';
        }).join("");
      }
      versionPanels.forEach(function(panel, index){
        panel.setAttribute("data-version-panel", product.versionLabels[index]);
        panel.classList.toggle("active", index === 0);
        var cards = releaseCards(product, index);
        panel.innerHTML = cards.map(function(item, cardIndex){
          return '<article class="version-card">' +
            '<span class="feature-no">' + ("0" + (cardIndex + 1)).slice(-2) + '</span>' +
            '<h3>' + esc(item.title) + '</h3>' +
            '<p>' + esc(item.desc) + '</p>' +
            '<span class="fine">' + esc(item.note || "RELEASE HIGHLIGHT") + '</span>' +
            '</article>';
        }).join("");
      });
    }

    var workflows = document.getElementById("workflows");
    if(workflows){
      var workflowTitle = query(".product-section-head h2", workflows);
      var workflowIntro = query(".product-section-head p", workflows);
      if(workflowTitle) workflowTitle.textContent = "One product page that answers three practical questions.";
      if(workflowIntro) workflowIntro.textContent = "Every product uses the same three workflow blocks, with product-family copy and visuals.";

      queryAll(".workflow-card", workflows).forEach(function(card, index){
        var item = product.workflows[index];
        if(!item) return;
        var step = query(".workflow-step", card);
        var title = query("h3", card);
        var desc = query("p", card);
        var list = query("ul", card);
        if(step) step.textContent = item.step;
        if(title) title.textContent = item.title;
        if(desc) desc.textContent = item.desc;
        if(list){
          list.innerHTML = item.points.map(function(point){
            return '<li>' + icon("check") + esc(point) + '</li>';
          }).join("");
        }
      });
    }

    var quote = query(".customer-quote blockquote");
    if(quote) quote.textContent = product.customerQuote;
    var customerTag = query(".customer-signature .pill");
    var customerName = query(".customer-signature > div > b");
    var customerRegion = query(".customer-signature > div > span");
    if(customerTag) customerTag.textContent = product.customerTag;
    if(customerName) customerName.textContent = product.customerName;
    if(customerRegion) customerRegion.textContent = product.customerRegion;

    var relatedGrid = query(".related-grid");
    if(relatedGrid){
      relatedGrid.innerHTML = product.related.map(function(relatedSlug){
        var related = bySlug[relatedSlug];
        if(!related) return "";
        return '<a class="related-card" href="?product=' + encodeURIComponent(related.slug) + '#overview">' +
          icon(related.icon) +
          '<h3>' + esc(related.name) + '</h3>' +
          '<p>' + esc(related.lead) + '</p>' +
          '<span>Explore product ' + icon("arrow") + '</span>' +
          '</a>';
      }).join("");
    }

    var switchSection = document.getElementById("switch");
    if(switchSection){
      var switchIntro = query(".product-section-head p", switchSection);
      if(switchIntro) switchIntro.textContent = "See how " + product.name + " fits into a practical pilot, migration plan and local rollout.";
    }

    var specs = document.getElementById("specs");
    if(specs && product.spec){
      var specTitle = query(".spec-summary h3", specs);
      var specSummary = query(".spec-summary > p", specs);
      var specPlatforms = query(".spec-platforms", specs);
      var specBody = query(".spec-table tbody", specs);
      if(specTitle) specTitle.textContent = product.spec.title;
      if(specSummary) specSummary.textContent = product.spec.summary;
      if(specPlatforms){
        specPlatforms.innerHTML = product.spec.platforms.map(function(item){
          return '<div class="spec-platform">' + icon(item.icon) +
            '<div><b>' + esc(item.title) + '</b><span>' + esc(item.desc) + '</span></div></div>';
        }).join("");
      }
      if(specBody){
        specBody.innerHTML = product.spec.rows.map(function(row){
          return '<tr><td>' + esc(row[0]) + '</td><td>' + esc(row[1]) + '</td><td>' + esc(row[2]) + '</td></tr>';
        }).join("");
      }
    }

    var faqList = query(".faq-list");
    if(faqList){
      faqList.innerHTML = product.faqs.map(function(item, index){
        var open = index === 0;
        return '<div class="faq-item' + (open ? " open" : "") + '">' +
          '<button class="faq-question" type="button" aria-expanded="' + (open ? "true" : "false") + '">' +
          esc(item.q) + icon("chevron") + '</button>' +
          '<div class="faq-answer">' + esc(item.a) + '</div>' +
          '</div>';
      }).join("");
    }

    var finalTitle = query("#finalCta h2");
    var finalBody = query("#finalCta p");
    if(finalTitle) finalTitle.textContent = product.finalTitle;
    if(finalBody) finalBody.textContent = product.finalBody;

    queryAll('a[href*="gstarsoft-store-v1/index.html"]').forEach(function(link){
      var hash = (link.getAttribute("href") || "").indexOf("#product") !== -1 ? "#product" : "#catalog";
      link.setAttribute("href", "../gstarsoft-store-v1/index.html?product=" + encodeURIComponent(product.slug) + hash);
    });

    queryAll('a[href*="gstarsoft-prototype-v4/index.html#download"]').forEach(function(link){
      link.setAttribute("href", "../gstarsoft-prototype-v4/index.html?product=" + encodeURIComponent(product.slug) + "#download");
    });

    if(updateUrl) writeSlugToUrl(product.slug);
    document.dispatchEvent(new CustomEvent("gstar:product-applied", {detail:{slug:product.slug}}));
  }

  buildPicker();

  if(picker){
    picker.addEventListener("change", function(){
      applyProduct(picker.value, true);
      window.scrollTo({top:0, behavior:"smooth"});
    });
  }

  window.addEventListener("popstate", function(){
    applyProduct(currentSlug() || products[0].slug, false);
  });

  var initial = currentSlug();
  applyProduct(bySlug[initial] ? initial : products[0].slug, !bySlug[initial]);
})();
