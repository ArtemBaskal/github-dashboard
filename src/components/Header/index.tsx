import React, { forwardRef } from 'react';
import { ROUTES } from 'utils/consts';
import { Link } from 'react-router-dom';
import { startGithubOAuth } from 'utils/githubAuth';
import 'components/Header/index.css';

const Header = React.forwardRef<HTMLHeadElement>((props, ref) => (
  <header className="header__container" ref={ref}>
    <Link to={ROUTES.MAIN} className="header__link">
      <img
        className="header__brand-mark"
        src={`${process.env.PUBLIC_URL}/aurora-logo.svg`}
        alt="Dashboard logo"
      />
      <h2 className="header__link--name">Dashboard</h2>
    </Link>
    <button type="button" className="header__auth-button" onClick={startGithubOAuth}>
      Sign in with GitHub
    </button>
  </header>
));

export default Header;
