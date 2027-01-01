/* CONTROLLER: information pages. */
KC.Controllers.Page = {
  about() { KC.Controllers.App.show(KC.Views.Page.about(), 'About us', 'KoodiCart vision, mission, objectives and customers.'); },
  help() { this.withForm(KC.Views.Page.help({ faqs: KC.Models.Chat.faqs }), 'Help and support', 'Feedback sent. Thank you.'); },
  contact() { this.withForm(KC.Views.Page.contact({ user: KC.Models.User.current() }), 'Contact us', 'Message sent. We reply within one working day.'); },

  withForm(html, title, thanks) {
    const page = KC.Controllers.App.show(html, title);
    KC.Views.Page.bind(page, {
      send(v, form) {
        const r = KC.Models.User.sendMessage(v);
        const errors = { ...(form.id === 'feedback' && !v.stars ? { stars: 'Choose a rating from 1 to 5 stars.' } : {}), ...r.errors };
        KC.Views.Parts.showErrors(form, errors);
        if (!Object.keys(errors).length) { form.reset(); KC.Views.Layout.toast(thanks); }
      }
    });
  },

  notFound(title = 'Page not found', text = 'The address may be wrong or the page has moved.', link = ['Go to the homepage', '#/']) {
    KC.Controllers.App.show(KC.Views.Page.notFound({ title, text, link }), title);
  }
};
